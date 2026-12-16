import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useTRPC } from "@/trpc/client";
import { useEscalationsParams } from "./use-escalations-params";

export const useSuspenseEscalations = () => {
  const trpc = useTRPC();
  const [params] = useEscalationsParams();

  return useSuspenseQuery(trpc.escalations.list.queryOptions(params));
};

export const useSuspenseEscalation = (id: string) => {
  const trpc = useTRPC();
  return useSuspenseQuery(trpc.escalations.getOne.queryOptions({ id }));
};

export const useResolveEscalation = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [params] = useEscalationsParams();

  const invalidate = () => {
    queryClient.invalidateQueries(trpc.escalations.list.queryOptions(params));
  };

  const approve = useMutation(
    trpc.escalations.approve.mutationOptions({
      onSuccess: () => {
        toast.success("Lead approved");
        invalidate();
      },
      onError: (error) => {
        toast.error(`Failed to approve: ${error.message}`);
      },
    }),
  );

  const dismiss = useMutation(
    trpc.escalations.dismiss.mutationOptions({
      onSuccess: () => {
        toast.success("Lead dismissed");
        invalidate();
      },
      onError: (error) => {
        toast.error(`Failed to dismiss: ${error.message}`);
      },
    }),
  );

  return { approve, dismiss };
};
