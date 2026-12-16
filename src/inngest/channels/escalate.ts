import { channel, topic } from "@inngest/realtime";

export const ESCALATE_CHANNEL_NAME = "escalate-execution";

export const escalateChannel = channel(ESCALATE_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
