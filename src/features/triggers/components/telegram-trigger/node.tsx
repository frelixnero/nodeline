import type { NodeProps } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { TELEGRAM_TRIGGER_CHANNEL_NAME } from "@/inngest/channels/telegram-trigger";
import { BaseTriggerNode } from "../base-trigger-node";
import { fetchTelegramTriggerRealtimeToken } from "./actions";

const TelegramTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.TelegramTriggerDialog),
  { ssr: false },
);

export const TelegramTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: TELEGRAM_TRIGGER_CHANNEL_NAME,
    topic: "status",
    refreshToken: fetchTelegramTriggerRealtimeToken,
  });

  return (
    <>
      <TelegramTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon="/logos/telegram.svg"
        name="Telegram"
        description="When a Telegram message comes in, trigger a workflow"
        status={nodeStatus}
        onSettings={handleOpenSettings}
      />
    </>
  );
});
