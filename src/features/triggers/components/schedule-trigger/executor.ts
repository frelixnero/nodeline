import type { NodeExecutor } from "@/features/executions/types";
import { scheduleTriggerChannel } from "@/inngest/channels/schedule-trigger";

type ScheduleTriggerData = {
  enabled?: boolean;
  frequency?: string;
  timeOfDay?: string;
  timezone?: string;
};

/**
 * The schedule trigger is an identity pass-through. The actual scheduling is
 * driven by the `schedule-runner` cron function, which reads this node's data
 * (frequency / timeOfDay / timezone) and fans out executions on the cadence.
 */
export const scheduleTriggerExecutor: NodeExecutor<
  ScheduleTriggerData
> = async ({ nodeId, context, step, publish }) => {
  await publish(scheduleTriggerChannel().status({ nodeId, status: "loading" }));

  try {
    const result = await step.run(
      `schedule-trigger-${nodeId}`,
      async () => context,
    );
    await publish(
      scheduleTriggerChannel().status({ nodeId, status: "success" }),
    );
    return result;
  } catch (error) {
    await publish(scheduleTriggerChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
