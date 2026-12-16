"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import type { GeminiFormValues } from "./dialog";

const GeminiDialog = dynamic(
  () => import("./dialog").then((m) => m.GeminiDialog),
  { ssr: false },
);

import { fetchGeminiRealtimeToken } from "./actions";

type GeminiNodeData = {
  variableName?: string;
  credentialId: string;
  model?: GeminiFormValues["model"];
  systemPrompt?: string;
  userPrompt?: string;
  retries?: number;
};

type GeminiNodeType = Node<GeminiNodeData>;

export const GeminiNode = memo((props: NodeProps<GeminiNodeType>) => {
  const { setNodes } = useReactFlow();

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: GeminiFormValues) => {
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
              systemPrompt: values.systemPrompt,
              userPrompt: values.userPrompt,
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
    channel: "gemini-channel-execution",
    topic: "status",
    refreshToken: fetchGeminiRealtimeToken,
  });

  const nodeData = props.data as GeminiNodeData;
  const description = nodeData?.userPrompt
    ? `${nodeData.model || "gemini-3.5-flash-lite"}: ${nodeData.userPrompt.slice(0, 50)}...`
    : "Not Configured";

  return (
    <>
      <GeminiDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
        defaultVariableName={nodeData?.variableName || ""}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={"/logos/gemini.svg"}
        name="Gemini"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

GeminiNode.displayName = "GeminiNode";
