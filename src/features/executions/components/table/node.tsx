"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { TableIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchTableRealtimeToken } from "./actions";
import type { TableNodeFormValues } from "./dialog";

const TableNodeDialog = dynamic(
  () => import("./dialog").then((m) => m.TableNodeDialog),
  { ssr: false },
);

import type { TableFilter } from "./types";

type TableNodeData = {
  variableName?: string;
  operation?: "insert" | "find";
  tableId?: string;
  values?: Record<string, string>;
  filter?: TableFilter;
};

type TableNodeType = Node<TableNodeData>;

export const TableNode = memo((props: NodeProps<TableNodeType>) => {
  const { setNodes } = useReactFlow();

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: TableNodeFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              variableName: values.variableName,
              operation: values.operation,
              tableId: values.tableId,
              values: values.values,
              filter: values.filter,
            },
          };
        }
        return node;
      }),
    );
  };

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "table-execution",
    topic: "status",
    refreshToken: fetchTableRealtimeToken,
  });

  const nodeData = props.data as TableNodeData;
  const description = nodeData?.tableId
    ? `Table • ${nodeData.operation === "find" ? "Find rows" : "Insert row"}`
    : "Not Configured";

  return (
    <>
      <TableNodeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
        defaultVariableName={nodeData?.variableName || ""}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={TableIcon}
        name="Table"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

TableNode.displayName = "TableNode";
