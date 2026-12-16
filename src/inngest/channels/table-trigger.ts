import { channel, topic } from "@inngest/realtime";

export const TABLE_TRIGGER_CHANNEL_NAME = "table-trigger-execution";

export const tableTriggerChannel = channel(TABLE_TRIGGER_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
