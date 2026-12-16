import { channel, topic } from "@inngest/realtime";

export const TABLE_CHANNEL_NAME = "table-execution";

export const tableChannel = channel(TABLE_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
