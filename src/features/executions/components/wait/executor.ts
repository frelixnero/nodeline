import type { NodeExecutor } from "@/features/executions/types";
import { waitChannel } from "@/inngest/channels/wait";

type WaitData = {
  duration?: string;
};

export const waitExecutor: NodeExecutor<WaitData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(waitChannel().status({ nodeId, status: "loading" }));

  const duration = data.duration || "24h";

  try {
    await step.sleep(`wait-${nodeId}`, duration);
    await publish(waitChannel().status({ nodeId, status: "success" }));
    return { ...context, waitedFor: duration };
  } catch (error) {
    await publish(waitChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
