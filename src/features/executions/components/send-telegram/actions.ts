"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { sendTelegramChannel } from "@/inngest/channels/send-telegram";
import { inngest } from "@/inngest/client";

export type SendTelegramToken = Realtime.Token<
  typeof sendTelegramChannel,
  ["status"]
>;

export async function fetchSendTelegramRealtimeToken(): Promise<SendTelegramToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: sendTelegramChannel(),
    topics: ["status"],
  });

  return token;
}
