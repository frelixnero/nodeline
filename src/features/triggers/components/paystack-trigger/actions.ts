"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { paystackTriggerChannel } from "@/inngest/channels/paystack-trigger";
import { inngest } from "@/inngest/client";

export type PaystackTriggerToken = Realtime.Token<
  typeof paystackTriggerChannel,
  ["status"]
>;

export async function fetchPaystackTriggerRealtimeToken(): Promise<PaystackTriggerToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: paystackTriggerChannel(),
    topics: ["status"],
  });

  return token;
}
