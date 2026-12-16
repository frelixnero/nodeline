"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { ocrChannel } from "@/inngest/channels/ocr";
import { inngest } from "@/inngest/client";

export type OcrToken = Realtime.Token<typeof ocrChannel, ["status"]>;

export async function fetchOcrRealtimeToken(): Promise<OcrToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: ocrChannel(),
    topics: ["status"],
  });

  return token;
}
