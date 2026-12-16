import { createId } from "@paralleldrive/cuid2";
import { NonRetriableError } from "inngest";
import toposort from "toposort";
import type { Connection } from "@/generated/prisma/client";
import { NodeType } from "@/generated/prisma/enums";
import prisma from "@/lib/db";
import { inngest } from "./client";

export const topologicalSort = <T extends { id: string }>(
  nodes: T[],
  connections: Connection[],
): T[] => {
  const nodeIds = nodes.map((node) => node.id);
  const nodeIdSet = new Set(nodeIds);

  // Keep only edges between nodes that actually exist in this workflow.
  // Drop self-loops (a node depending on itself is not a valid dependency)
  // and duplicate edges.
  const seen = new Set<string>();
  const edges: [string, string][] = [];

  for (const conn of connections) {
    if (!nodeIdSet.has(conn.fromNodeId) || !nodeIdSet.has(conn.toNodeId)) {
      continue;
    }
    if (conn.fromNodeId === conn.toNodeId) {
      continue;
    }
    const key = `${conn.fromNodeId}->${conn.toNodeId}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    edges.push([conn.fromNodeId, conn.toNodeId]);
  }

  // No dependency constraints: keep the original order (nodes can run in any order).
  if (edges.length === 0) {
    return nodes;
  }

  let sortedNodeIds: string[];
  try {
    // `toposort.array` accepts a full node list, so unconnected nodes are
    // included in the result without needing fake self-edges (which the
    // library treats as a cycle).
    sortedNodeIds = toposort.array(nodeIds, edges);
  } catch (error) {
    if (error instanceof Error && error.message.includes("Cyclic dependency")) {
      throw new NonRetriableError(
        `Workflow has a cycle: ${error.message}. Remove the loop and try again.`,
        { cause: error },
      );
    }
    throw error;
  }

  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  return sortedNodeIds.map((id) => nodeMap.get(id)!).filter(Boolean);
};

export const sendWorkflowExecution = async (data: {
  workflowId: string;
  [key: string]: any;
}) => {
  return inngest.send({
    name: "workflow/execute.workflow",
    data,
    id: createId(),
  });
};

export const sendWorkflowExecutions = async (
  events: Array<{ workflowId: string; initialData?: Record<string, unknown> }>,
) => {
  return inngest.send(
    events.map((event) => ({
      name: "workflow/execute.workflow",
      data: event,
      id: createId(),
    })),
  );
};

/**
 * Starts a workflow for a given user, fanning out one execution per table row
 * when the workflow is triggered by a "for each table row" trigger, otherwise
 * a single execution. Used by the Execute button, the schedule runner, and the
 * inbound email receiver so fan-out behavior is identical everywhere.
 *
 * Returns the number of executions sent.
 */
export const startWorkflowExecution = async (
  workflowId: string,
  userId: string,
): Promise<number> => {
  const workflow = await prisma.workFLow.findUniqueOrThrow({
    where: { id: workflowId, userId },
    include: { nodes: true },
  });

  const tableTrigger = workflow.nodes.find(
    (node) => node.type === NodeType.TABLE_TRIGGER,
  );

  if (tableTrigger) {
    const triggerData = (tableTrigger.data ?? {}) as Record<string, unknown>;
    const tableId = triggerData.tableId as string | undefined;

    if (!tableId) {
      throw new Error("The table trigger has no table selected.");
    }

    const table = await prisma.table.findFirst({
      where: { id: tableId, userId },
    });

    if (!table) {
      throw new Error("The table selected by the trigger was not found.");
    }

    const rows = await prisma.row.findMany({
      where: { tableId },
      orderBy: { createdAt: "asc" },
    });

    await sendWorkflowExecutions(
      rows.map((row) => ({
        workflowId,
        initialData: {
          lead: row.data,
          leadRowId: row.id,
        },
      })),
    );

    return rows.length;
  }

  await sendWorkflowExecution({ workflowId });
  return 1;
};
