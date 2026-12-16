"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { tableChannel } from "@/inngest/channels/table";
import { inngest } from "@/inngest/client";

export type TableToken = Realtime.Token<typeof tableChannel, ["status"]>;

export async function fetchTableRealtimeToken(): Promise<TableToken> {
  const token = await getSubscriptionToken(inngest, {
    channel: tableChannel(),
    topics: ["status"],
  });

  return token;
}
