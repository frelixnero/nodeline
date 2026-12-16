import { channel, topic } from "@inngest/realtime";

export const OCR_CHANNEL_NAME = "ocr-execution";

export const ocrChannel = channel(OCR_CHANNEL_NAME).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
