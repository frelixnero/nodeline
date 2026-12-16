import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { TableRowsSplitIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { BaseTriggerNode } from "@/features/triggers/components/base-trigger-node";
import { fetchTableTriggerRealtimeToken } from "./actions";
import type { TableTriggerFormValues } from "./dialog";

const TableTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.TableTriggerDialog),
  { ssr: false },
);

type TableTriggerNodeData = {
  tableId?: string;
};

type TableTriggerNodeType = Node<TableTriggerNodeData>;

export const TableTriggerNode = memo(
  (props: NodeProps<TableTriggerNodeType>) => {
    const { setNodes } = useReactFlow();
    const [dialogOpen, setDialogOpen] = useState(false);
    const handleOpenSettings = () => setDialogOpen(true);

    const handleSubmit = (values: TableTriggerFormValues) => {
      setNodes((nodes) =>
        nodes.map((node) =>
          node.id === props.id
            ? { ...node, data: { ...node.data, tableId: values.tableId } }
            : node,
        ),
      );
    };

    const nodeStatus = useNodeStatus({
      nodeId: props.id,
      channel: "table-trigger-execution",
      topic: "status",
      refreshToken: fetchTableTriggerRealtimeToken,
    });

    const nodeData = props.data as TableTriggerNodeData;
    const description = nodeData?.tableId
      ? "For each row in table"
      : "Not Configured";

    return (
      <>
        <TableTriggerDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
          defaultValues={nodeData}
        />
        <BaseTriggerNode
          {...props}
          icon={TableRowsSplitIcon}
          name="For Each Table Row"
          description={description}
          status={nodeStatus}
          onSettings={handleOpenSettings}
        />
      </>
    );
  },
);

TableTriggerNode.displayName = "TableTriggerNode";
