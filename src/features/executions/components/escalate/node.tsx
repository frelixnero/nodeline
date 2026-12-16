"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { UserRoundCheckIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchEscalateRealtimeToken } from "./actions";
import type { EscalateFormValues } from "./dialog";

const EscalateDialog = dynamic(
  () => import("./dialog").then((m) => m.EscalateDialog),
  { ssr: false },
);

type EscalateNodeData = {
  variableName?: string;
  title?: string;
  leadVariable?: string;
  condition?: string;
  slackWebhook?: string;
  discordWebhook?: string;
  timeout?: string;
  retries?: number;
};

type EscalateNodeType = Node<EscalateNodeData>;

export const EscalateNode = memo((props: NodeProps<EscalateNodeType>) => {
  const { setNodes } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: EscalateFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              variableName: values.variableName,
              title: values.title,
              leadVariable: values.leadVariable,
              condition: values.condition,
              slackWebhook: values.slackWebhook,
              discordWebhook: values.discordWebhook,
              timeout: values.timeout,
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
    channel: "escalate-execution",
    topic: "status",
    refreshToken: fetchEscalateRealtimeToken,
  });

  const nodeData = props.data as EscalateNodeData;
  const description = nodeData?.title
    ? `Escalate: ${nodeData.title.slice(0, 50)}`
    : "Flag lead for human review";

  return (
    <>
      <EscalateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
        defaultVariableName={nodeData?.variableName || ""}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={UserRoundCheckIcon}
        name="Escalate"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

EscalateNode.displayName = "EscalateNode";
