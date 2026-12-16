"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { openAIChannel } from "@/inngest/channels/openai";
import { inngest } from "@/inngest/client";

export type openAIToken = Realtime.Token<typeof openAIChannel, ["status"]>;

export async function fetchOpenAIRealtimeToken(): Promise<openAIToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: openAIChannel(),
    topics: ["status"],
  });

  return token;
}
