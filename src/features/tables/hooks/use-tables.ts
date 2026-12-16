import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useTRPC } from "@/trpc/client";
import { useTablesParams } from "./use-tables-params";

export const useSuspenseTables = () => {
  const trpc = useTRPC();
  const [params] = useTablesParams();

  return useSuspenseQuery(trpc.tables.list.queryOptions(params));
};

export const useTablesOptions = () => {
  const trpc = useTRPC();

  return useQuery(
    trpc.tables.list.queryOptions({
      page: 1,
      pageSize: 100,
      search: "",
    }),
  );
};

export const useSuspenseTable = (id: string) => {
  const trpc = useTRPC();
  return useSuspenseQuery(trpc.tables.get.queryOptions({ id }));
};

export const useSuspenseRows = (tableId: string) => {
  const trpc = useTRPC();
  return useSuspenseQuery(
    trpc.tables.listRows.queryOptions({ tableId, page: 1, pageSize: 100 }),
  );
};

export const useCreateTable = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.tables.create.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Table "${data.name}" created`);
        queryClient.invalidateQueries(trpc.tables.list.queryOptions({}));
      },
      onError: (error) => {
        toast.error(`Failed to create table: ${error.message}`);
      },
    }),
  );
};

export const useRemoveTable = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.tables.delete.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Table "${data.name}" deleted`);
        queryClient.invalidateQueries(trpc.tables.list.queryOptions({}));
      },
      onError: (error) => {
        toast.error(`Failed to delete table: ${error.message}`);
      },
    }),
  );
};

export const useAddRow = (tableId: string) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.tables.addRow.mutationOptions({
      onSuccess: () => {
        toast.success("Row added");
        queryClient.invalidateQueries(
          trpc.tables.listRows.queryOptions({ tableId }),
        );
        queryClient.invalidateQueries(
          trpc.tables.get.queryOptions({ id: tableId }),
        );
      },
      onError: (error) => {
        toast.error(`Failed to add row: ${error.message}`);
      },
    }),
  );
};

export const useRemoveRow = (tableId: string) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.tables.deleteRow.mutationOptions({
      onSuccess: () => {
        toast.success("Row deleted");
        queryClient.invalidateQueries(
          trpc.tables.listRows.queryOptions({ tableId }),
        );
        queryClient.invalidateQueries(
          trpc.tables.get.queryOptions({ id: tableId }),
        );
      },
      onError: (error) => {
        toast.error(`Failed to delete row: ${error.message}`);
      },
    }),
  );
};
