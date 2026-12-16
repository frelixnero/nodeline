import type { NodeExecutor } from "@/features/executions/types";
import { paystackTriggerChannel } from "@/inngest/channels/paystack-trigger";

type PaystackTriggerData = Record<string, unknown>;

export const paystackTriggerExecutor: NodeExecutor<
  PaystackTriggerData
> = async ({ nodeId, context, step, publish }) => {
  await publish(paystackTriggerChannel().status({ nodeId, status: "loading" }));

  try {
    const result = await step.run("paystack-trigger", async () => context);
    await publish(
      paystackTriggerChannel().status({ nodeId, status: "success" }),
    );
    return result;
  } catch (error) {
    await publish(paystackTriggerChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
