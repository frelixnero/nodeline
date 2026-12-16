"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchSendTelegramRealtimeToken } from "./actions";
import type { SendTelegramFormValues } from "./dialog";

const SendTelegramDialog = dynamic(
  () => import("./dialog").then((m) => m.SendTelegramDialog),
  { ssr: false },
);

type SendTelegramNodeData = {
  variableName?: string;
  credentialId: string;
  chatId?: string;
  text?: string;
  retries?: number;
};

type SendTelegramNodeType = Node<SendTelegramNodeData>;

export const SendTelegramNode = memo(
  (props: NodeProps<SendTelegramNodeType>) => {
    const { setNodes } = useReactFlow();

    const [dialogOpen, setDialogOpen] = useState(false);
    const handleOpenSettings = () => setDialogOpen(true);

    const handleSubmit = (values: SendTelegramFormValues) => {
      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === props.id) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: values.variableName,
                credentialId: values.credentialId,
                chatId: values.chatId,
                text: values.text,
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
      channel: "send-telegram-execution",
      topic: "status",
      refreshToken: fetchSendTelegramRealtimeToken,
    });

    const nodeData = props.data as SendTelegramNodeData;
    const description = nodeData?.chatId
      ? `Send Telegram to ${nodeData.chatId.slice(0, 30)}`
      : "Not Configured";

    return (
      <>
        <SendTelegramDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
          defaultValues={nodeData}
          defaultVariableName={nodeData?.variableName || ""}
        />
        <BaseExecutionNode
          {...props}
          id={props.id}
          icon="/logos/telegram.svg"
          name="Send Telegram"
          description={description}
          status={nodeStatus}
          onDoubleClick={handleOpenSettings}
          onSettings={handleOpenSettings}
        />
      </>
    );
  },
);

SendTelegramNode.displayName = "SendTelegramNode";
