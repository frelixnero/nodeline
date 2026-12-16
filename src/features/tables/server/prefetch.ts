import type { inferInput } from "@trpc/tanstack-react-query";
import { prefetch, trpc } from "@/trpc/server";

type ListInput = inferInput<typeof trpc.tables.list>;

export const prefetchTables = (params: ListInput) => {
  return prefetch(trpc.tables.list.queryOptions(params));
};

export const prefetchTable = (id: string) => {
  return prefetch(trpc.tables.get.queryOptions({ id }));
};

export const prefetchRows = (tableId: string) => {
  return prefetch(
    trpc.tables.listRows.queryOptions({ tableId, page: 1, pageSize: 100 }),
  );
};
