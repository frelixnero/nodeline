"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { sendEmailChannel } from "@/inngest/channels/send-email";
import { inngest } from "@/inngest/client";

export type SendEmailToken = Realtime.Token<
  typeof sendEmailChannel,
  ["status"]
>;

export async function fetchSendEmailRealtimeToken(): Promise<SendEmailToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: sendEmailChannel(),
    topics: ["status"],
  });

  return token;
}
