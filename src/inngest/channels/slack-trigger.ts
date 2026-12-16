import { channel, topic } from "@inngest/realtime";

export const SLACK_TRIGGER_CHANNEL_NAME = "slack-trigger-execution";

export const slackTriggerChannel = channel(SLACK_TRIGGER_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
