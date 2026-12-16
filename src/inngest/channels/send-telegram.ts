import { channel, topic } from "@inngest/realtime";

export const SEND_TELEGRAM_CHANNEL_NAME = "send-telegram-execution";

export const sendTelegramChannel = channel(SEND_TELEGRAM_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
