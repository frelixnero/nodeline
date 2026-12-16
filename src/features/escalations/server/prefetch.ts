import type { inferInput } from "@trpc/tanstack-react-query";
import { prefetch, trpc } from "@/trpc/server";

type ListInput = inferInput<typeof trpc.escalations.list>;

export const prefetchEscalations = (params: ListInput) => {
  return prefetch(trpc.escalations.list.queryOptions(params));
};

export const prefetchEscalation = (id: string) => {
  return prefetch(trpc.escalations.getOne.queryOptions({ id }));
};
