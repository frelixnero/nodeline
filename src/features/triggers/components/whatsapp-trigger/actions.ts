"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { whatsappTriggerChannel } from "@/inngest/channels/whatsapp-trigger";
import { inngest } from "@/inngest/client";

export type WhatsappTriggerToken = Realtime.Token<
  typeof whatsappTriggerChannel,
  ["status"]
>;

export async function fetchWhatsappTriggerRealtimeToken(): Promise<WhatsappTriggerToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: whatsappTriggerChannel(),
    topics: ["status"],
  });

  return token;
}
