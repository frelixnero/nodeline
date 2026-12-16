"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { sendWhatsappChannel } from "@/inngest/channels/send-whatsapp";
import { inngest } from "@/inngest/client";

export type SendWhatsappToken = Realtime.Token<
  typeof sendWhatsappChannel,
  ["status"]
>;

export async function fetchSendWhatsappRealtimeToken(): Promise<SendWhatsappToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: sendWhatsappChannel(),
    topics: ["status"],
  });

  return token;
}
