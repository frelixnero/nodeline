"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { tableTriggerChannel } from "@/inngest/channels/table-trigger";
import { inngest } from "@/inngest/client";

export type TableTriggerToken = Realtime.Token<
  typeof tableTriggerChannel,
  ["status"]
>;

export async function fetchTableTriggerRealtimeToken(): Promise<TableTriggerToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: tableTriggerChannel(),
    topics: ["status"],
  });

  return token;
}
