import { channel, topic } from "@inngest/realtime";

export const SEND_WHATSAPP_CHANNEL_NAME = "send-whatsapp-execution";

export const sendWhatsappChannel = channel(SEND_WHATSAPP_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
