import { channel, topic } from "@inngest/realtime";

export const PAYSTACK_TRIGGER_CHANNEL_NAME = "paystack-trigger-execution";

export const paystackTriggerChannel = channel(
  PAYSTACK_TRIGGER_CHANNEL_NAME,
).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
