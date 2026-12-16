import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTRPC } from "@/trpc/client";

export const useWorkflowsOptions = () => {
  const trpc = useTRPC();

  return useQuery(
    trpc.workflows.getMany.queryOptions({
      page: 1,
      pageSize: 100,
      search: "",
    }),
  );
};

export const useRunImport = () => {
  const trpc = useTRPC();

  return useMutation(
    trpc.imports.run.mutationOptions({
      onSuccess: (data) => {
        toast.success(
          `Import started: ${data.count} transaction${data.count === 1 ? "" : "s"} queued` +
            (data.truncated ? " (limited to 1000 rows)" : ""),
        );
      },
      onError: (error) => {
        toast.error(`Import failed: ${error.message}`);
      },
    }),
  );
};
