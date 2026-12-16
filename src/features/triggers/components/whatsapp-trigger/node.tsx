import type { NodeProps } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { WHATSAPP_TRIGGER_CHANNEL_NAME } from "@/inngest/channels/whatsapp-trigger";
import { BaseTriggerNode } from "../base-trigger-node";
import { fetchWhatsappTriggerRealtimeToken } from "./actions";

const WhatsappTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.WhatsappTriggerDialog),
  { ssr: false },
);

export const WhatsappTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: WHATSAPP_TRIGGER_CHANNEL_NAME,
    topic: "status",
    refreshToken: fetchWhatsappTriggerRealtimeToken,
  });

  return (
    <>
      <WhatsappTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon="/logos/whatsapp.svg"
        name="WhatsApp"
        description="When a WhatsApp message comes in, trigger a workflow"
        status={nodeStatus}
        onSettings={handleOpenSettings}
      />
    </>
  );
});
