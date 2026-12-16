import { TRPCError } from "@trpc/server";
import type { Edge, Node } from "@xyflow/react";
import z from "zod";
import { PAGINATION } from "@/config/constant";
import { NodeType } from "@/generated/prisma/browser";
import { ExecutionStatus } from "@/generated/prisma/enums";
import { inngest } from "@/inngest/client";
import { sendWorkflowExecution, sendWorkflowExecutions } from "@/inngest/utils";
import prisma from "@/lib/db";
import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";

export const workFlowsRouter = createTRPCRouter({
  execute: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Implementation for executing workflow
      const workflow = await prisma.workFLow.findUniqueOrThrow({
        where: {
          id: input.id,

          userId: ctx.auth.user.id,
        },
        include: {
          nodes: true,
        },
      });

      // If the workflow is triggered by a "for each table row" trigger,
      // fan out one execution per row, seeding each execution's initial
      // context with the row data as `lead`.
      const tableTrigger = workflow.nodes.find(
        (node) => node.type === NodeType.TABLE_TRIGGER,
      );

      if (tableTrigger) {
        const triggerData = (tableTrigger.data ?? {}) as Record<
          string,
          unknown
        >;
        const tableId = triggerData.tableId as string | undefined;

        if (!tableId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "The table trigger has no table selected. Open its settings and pick a table.",
          });
        }

        const table = await prisma.table.findFirst({
          where: { id: tableId, userId: ctx.auth.user.id },
        });

        if (!table) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "The table selected by the trigger was not found.",
          });
        }

        const rows = await prisma.row.findMany({
          where: { tableId },
          orderBy: { createdAt: "asc" },
        });

        await sendWorkflowExecutions(
          rows.map((row) => ({
            workflowId: input.id,
            initialData: {
              lead: row.data,
              leadRowId: row.id,
            },
          })),
        );

        return { ...workflow, executedFor: rows.length };
      }

      await sendWorkflowExecution({
        workflowId: input.id,
      });

      return workflow;
    }),
  create: premiumProcedure.mutation(({ ctx }) => {
    return prisma.workFLow.create({
      data: {
        name: "Untitled Workflow",
        userId: ctx.auth.user.id,
        nodes: {
          create: {
            type: NodeType.INITIAL,
            position: { x: 0, y: 0 },
            name: NodeType.INITIAL,
          },
        },
      },
    });
  }),
  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      return prisma.workFLow.delete({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
      });
    }),
  updateName: protectedProcedure
    .input(z.object({ id: z.string(), name: z.string().min(1) }))
    .mutation(({ ctx, input }) => {
      return prisma.workFLow.update({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
        data: {
          name: input.name,
        },
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        nodes: z.array(
          z.object({
            id: z.string(),
            type: z.nativeEnum(NodeType),
            position: z.object({ x: z.number(), y: z.number() }),
            data: z.record(z.string(), z.any()).optional(),
          }),
        ),
        edges: z.array(
          z.object({
            source: z.string(),
            target: z.string(),
            sourceHandle: z.string().nullish(),
            targetHandle: z.string().nullish(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, nodes, edges } = input;

      const workflow = await prisma.workFLow.findUniqueOrThrow({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
      });

      // Transaxction to ensure consistency
      return await prisma.$transaction(async (tx) => {
        // Delete existing nodes and connections
        await tx.node.deleteMany({
          where: {
            workflowId: id,
          },
        });

        // create nodes
        await tx.node.createMany({
          data: nodes.map((node) => ({
            id: node.id,
            workflowId: id,
            name: node.type,
            type: node.type,
            position: node.position,
            data: node.data || {},
          })),
        });

        await tx.connection.createMany({
          data: edges.map((edge) => ({
            fromNodeId: edge.source,
            toNodeId: edge.target,
            fromOutput: edge.sourceHandle || "main",
            toInput: edge.targetHandle || "main",
            workflowId: id,
          })),
        });

        // Update the workflow's updatedAt timestamp
        await tx.workFLow.update({
          where: { id },
          data: { updatedAt: new Date() },
        });

        return workflow;
      });
    }),
  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const workflow = await prisma.workFLow.findUnique({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
        include: {
          nodes: true,
          connections: true,
        },
      });

      if (!workflow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      // Transforming server/prisma nodes to react-flow-compatbile nodes
      const nodes: Node[] = workflow.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position as { x: number; y: number },
        data: (node.data as Record<string, unknown>) || {},
      }));

      // Transforming server/prisma connections to react-flow-compatible edges
      const edges: Edge[] = workflow.connections.map((connection) => ({
        id: connection.id,
        source: connection.fromNodeId,
        target: connection.toNodeId,
        sourceHandle: connection.fromOutput,
        targetHandle: connection.toInput,
      }));

      return {
        id: workflow.id,
        name: workflow.name,
        nodes,
        edges,
      };
    }),

  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().default(PAGINATION.DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(PAGINATION.MIN_PAGE_SIZE)
          .max(PAGINATION.MAX_PAGE_SIZE)
          .default(PAGINATION.DEFAULT_PAGE_SIZE),
        search: z.string().default(""),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, search } = input;

      const where = {
        userId: ctx.auth.user.id,
        name: {
          contains: search,
          mode: "insensitive" as const,
        },
      };

      const [items, totalCount] = await Promise.all([
        prisma.workFLow.findMany({
          skip: (page - 1) * pageSize,
          take: pageSize,
          where,
          orderBy: {
            updatedAt: "desc",
          },
          include: {
            nodes: {
              select: { type: true },
            },
          },
        }),
        prisma.workFLow.count({ where }),
      ]);

      // Aggregate execution stats for the current page in one query.
      const workflowIds = items.map((workflow) => workflow.id);
      const executionStats = workflowIds.length
        ? await prisma.execution.groupBy({
            by: ["workflowId", "status"],
            where: { workflowId: { in: workflowIds } },
            _count: { _all: true },
          })
        : [];

      const statsByWorkflow = new Map<
        string,
        { total: number; success: number; failed: number }
      >();
      for (const row of executionStats) {
        const entry = statsByWorkflow.get(row.workflowId) ?? {
          total: 0,
          success: 0,
          failed: 0,
        };
        entry.total += row._count._all;
        if (row.status === ExecutionStatus.SUCCESS) {
          entry.success += row._count._all;
        } else if (row.status === ExecutionStatus.FAILED) {
          entry.failed += row._count._all;
        }
        statsByWorkflow.set(row.workflowId, entry);
      }

      const totalPages = Math.ceil(totalCount / pageSize);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      // Map
      return {
        items: items.map((workflow) => ({
          id: workflow.id,
          name: workflow.name,
          createdAt: workflow.createdAt,
          updatedAt: workflow.updatedAt,
          nodeTypes: Array.from(
            new Set(
              workflow.nodes
                .map((node) => node.type)
                .filter((type) => type !== NodeType.INITIAL),
            ),
          ),
          stats: statsByWorkflow.get(workflow.id) ?? {
            total: 0,
            success: 0,
            failed: 0,
          },
        })),
        page,
        pageSize,
        totalCount,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      };
    }),
});
