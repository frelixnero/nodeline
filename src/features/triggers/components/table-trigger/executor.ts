import type { NodeExecutor } from "@/features/executions/types";
import { tableTriggerChannel } from "@/inngest/channels/table-trigger";

type TableTriggerData = {
  tableId?: string;
};

/**
 * The "for each table row" trigger. The actual fan-out (one execution per row)
 * happens in the workflow `execute` mutation before any execution starts; this
 * executor is an identity pass-through that just surfaces realtime status.
 */
export const tableTriggerExecutor: NodeExecutor<TableTriggerData> = async ({
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(tableTriggerChannel().status({ nodeId, status: "loading" }));

  try {
    const result = await step.run(
      `table-trigger-${nodeId}`,
      async () => context,
    );
    await publish(tableTriggerChannel().status({ nodeId, status: "success" }));
    return result;
  } catch (error) {
    await publish(tableTriggerChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
