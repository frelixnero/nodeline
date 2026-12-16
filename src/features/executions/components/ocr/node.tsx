"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { ScanTextIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchOcrRealtimeToken } from "./actions";
import type { OcrFormValues } from "./dialog";

const OcrDialog = dynamic(() => import("./dialog").then((m) => m.OcrDialog), {
  ssr: false,
});

type OcrNodeData = {
  variableName?: string;
  credentialId?: string;
  model?: string;
  image?: string;
  prompt?: string;
  retries?: number;
};

type OcrNodeType = Node<OcrNodeData>;

export const OcrNode = memo((props: NodeProps<OcrNodeType>) => {
  const { setNodes } = useReactFlow();

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: OcrFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              variableName: values.variableName,
              credentialId: values.credentialId,
              model: values.model,
              image: values.image,
              prompt: values.prompt,
              retries: values.retries,
            },
          };
        }
        return node;
      }),
    );
  };

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "ocr-execution",
    topic: "status",
    refreshToken: fetchOcrRealtimeToken,
  });

  const nodeData = props.data as OcrNodeData;
  const description = nodeData?.image
    ? `OCR: ${nodeData.image.slice(0, 40)}`
    : "Not Configured";

  return (
    <>
      <OcrDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
        defaultVariableName={nodeData?.variableName || ""}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={ScanTextIcon}
        name="OCR"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

OcrNode.displayName = "OcrNode";
