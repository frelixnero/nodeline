"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchSendWhatsappRealtimeToken } from "./actions";
import type { SendWhatsappFormValues } from "./dialog";

const SendWhatsappDialog = dynamic(
  () => import("./dialog").then((m) => m.SendWhatsappDialog),
  { ssr: false },
);

type SendWhatsappNodeData = {
  variableName?: string;
  credentialId: string;
  accountSid?: string;
  from?: string;
  to?: string;
  body?: string;
  retries?: number;
};

type SendWhatsappNodeType = Node<SendWhatsappNodeData>;

export const SendWhatsappNode = memo(
  (props: NodeProps<SendWhatsappNodeType>) => {
    const { setNodes } = useReactFlow();

    const [dialogOpen, setDialogOpen] = useState(false);
    const handleOpenSettings = () => setDialogOpen(true);

    const handleSubmit = (values: SendWhatsappFormValues) => {
      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === props.id) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: values.variableName,
                credentialId: values.credentialId,
                accountSid: values.accountSid,
                from: values.from,
                to: values.to,
                body: values.body,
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
      channel: "send-whatsapp-execution",
      topic: "status",
      refreshToken: fetchSendWhatsappRealtimeToken,
    });

    const nodeData = props.data as SendWhatsappNodeData;
    const description = nodeData?.to
      ? `Send WhatsApp to ${nodeData.to.slice(0, 30)}`
      : "Not Configured";

    return (
      <>
        <SendWhatsappDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
          defaultValues={nodeData}
          defaultVariableName={nodeData?.variableName || ""}
        />
        <BaseExecutionNode
          {...props}
          id={props.id}
          icon="/logos/whatsapp.svg"
          name="Send WhatsApp"
          description={description}
          status={nodeStatus}
          onDoubleClick={handleOpenSettings}
          onSettings={handleOpenSettings}
        />
      </>
    );
  },
);

SendWhatsappNode.displayName = "SendWhatsappNode";
