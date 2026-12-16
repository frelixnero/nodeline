import type { NodeProps } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { SLACK_TRIGGER_CHANNEL_NAME } from "@/inngest/channels/slack-trigger";
import { BaseTriggerNode } from "../base-trigger-node";
import { fetchSlackTriggerRealtimeToken } from "./actions";

const SlackTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.SlackTriggerDialog),
  { ssr: false },
);

export const SlackTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: SLACK_TRIGGER_CHANNEL_NAME,
    topic: "status",
    refreshToken: fetchSlackTriggerRealtimeToken,
  });

  return (
    <>
      <SlackTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon="/logos/slack.svg"
        name="Slack"
        description="When a Slack message comes in, trigger a workflow"
        status={nodeStatus}
        onSettings={handleOpenSettings}
      />
    </>
  );
});
