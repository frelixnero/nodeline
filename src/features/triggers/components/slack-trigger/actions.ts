"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { slackTriggerChannel } from "@/inngest/channels/slack-trigger";
import { inngest } from "@/inngest/client";

export type SlackTriggerToken = Realtime.Token<
  typeof slackTriggerChannel,
  ["status"]
>;

export async function fetchSlackTriggerRealtimeToken(): Promise<SlackTriggerToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: slackTriggerChannel(),
    topics: ["status"],
  });

  return token;
}
