"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { FileTextIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchGenerateReceiptRealtimeToken } from "./actions";
import type { GenerateReceiptFormValues } from "./dialog";

const GenerateReceiptDialog = dynamic(
  () => import("./dialog").then((m) => m.GenerateReceiptDialog),
  { ssr: false },
);

type GenerateReceiptNodeData = {
  variableName?: string;
  title?: string;
  recipient?: string;
  amount?: string;
  description?: string;
  reference?: string;
};

type GenerateReceiptNodeType = Node<GenerateReceiptNodeData>;

export const GenerateReceiptNode = memo(
  (props: NodeProps<GenerateReceiptNodeType>) => {
    const { setNodes } = useReactFlow();

    const [dialogOpen, setDialogOpen] = useState(false);
    const handleOpenSettings = () => setDialogOpen(true);

    const handleSubmit = (values: GenerateReceiptFormValues) => {
      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === props.id) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: values.variableName,
                title: values.title,
                recipient: values.recipient,
                amount: values.amount,
                description: values.description,
                reference: values.reference,
              },
            };
          }
          return node;
        }),
      );
    };

    const nodeStatus = useNodeStatus({
      nodeId: props.id,
      channel: "generate-receipt-execution",
      topic: "status",
      refreshToken: fetchGenerateReceiptRealtimeToken,
    });

    const nodeData = props.data as GenerateReceiptNodeData;
    const description = nodeData?.title
      ? `Receipt: ${nodeData.title.slice(0, 50)}`
      : "Not Configured";

    return (
      <>
        <GenerateReceiptDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
          defaultValues={nodeData}
          defaultVariableName={nodeData?.variableName || ""}
        />
        <BaseExecutionNode
          {...props}
          id={props.id}
          icon={FileTextIcon}
          name="Generate Receipt"
          description={description}
          status={nodeStatus}
          onDoubleClick={handleOpenSettings}
          onSettings={handleOpenSettings}
        />
      </>
    );
  },
);

GenerateReceiptNode.displayName = "GenerateReceiptNode";
