"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { escalateChannel } from "@/inngest/channels/escalate";
import { inngest } from "@/inngest/client";

export type EscalateToken = Realtime.Token<typeof escalateChannel, ["status"]>;

export async function fetchEscalateRealtimeToken(): Promise<EscalateToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: escalateChannel(),
    topics: ["status"],
  });

  return token;
}
