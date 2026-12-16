import { channel, topic } from "@inngest/realtime";

export const GENERATE_RECEIPT_CHANNEL_NAME = "generate-receipt-execution";

export const generateReceiptChannel = channel(
  GENERATE_RECEIPT_CHANNEL_NAME,
).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
