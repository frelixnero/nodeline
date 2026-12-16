"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { generateReceiptChannel } from "@/inngest/channels/generate-receipt";
import { inngest } from "@/inngest/client";

export type GenerateReceiptToken = Realtime.Token<
  typeof generateReceiptChannel,
  ["status"]
>;

export async function fetchGenerateReceiptRealtimeToken(): Promise<GenerateReceiptToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: generateReceiptChannel(),
    topics: ["status"],
  });

  return token;
}
