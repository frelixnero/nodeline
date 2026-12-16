import type { NodeExecutor } from "@/features/executions/types";
import { slackTriggerChannel } from "@/inngest/channels/slack-trigger";

type SlackTriggerData = Record<string, unknown>;

export const slackTriggerExecutor: NodeExecutor<SlackTriggerData> = async ({
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(slackTriggerChannel().status({ nodeId, status: "loading" }));

  try {
    const result = await step.run("slack-trigger", async () => context);
    await publish(slackTriggerChannel().status({ nodeId, status: "success" }));
    return result;
  } catch (error) {
    await publish(slackTriggerChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
