"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchSendEmailRealtimeToken } from "./actions";
import type { SendEmailFormValues } from "./dialog";

const SendEmailDialog = dynamic(
  () => import("./dialog").then((m) => m.SendEmailDialog),
  { ssr: false },
);

type SendEmailNodeData = {
  variableName?: string;
  credentialId: string;
  from?: string;
  to?: string;
  subject?: string;
  html?: string;
  text?: string;
  replyTo?: string;
  listUnsubscribe?: string;
  attachmentVariable?: string;
  retries?: number;
};

type SendEmailNodeType = Node<SendEmailNodeData>;

export const SendEmailNode = memo((props: NodeProps<SendEmailNodeType>) => {
  const { setNodes } = useReactFlow();

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: SendEmailFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              variableName: values.variableName,
              credentialId: values.credentialId,
              from: values.from,
              to: values.to,
              subject: values.subject,
              html: values.html,
              text: values.text,
              replyTo: values.replyTo,
              listUnsubscribe: values.listUnsubscribe,
              attachmentVariable: values.attachmentVariable,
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
    channel: "send-email-execution",
    topic: "status",
    refreshToken: fetchSendEmailRealtimeToken,
  });

  const nodeData = props.data as SendEmailNodeData;
  const description = nodeData?.subject
    ? `Send: ${nodeData.subject.slice(0, 50)}...`
    : "Not Configured";

  return (
    <>
      <SendEmailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
        defaultVariableName={nodeData?.variableName || ""}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon="/logos/resend.svg"
        name="Send Email"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

SendEmailNode.displayName = "SendEmailNode";
