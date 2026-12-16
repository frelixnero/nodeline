import type { NodeExecutor } from "@/features/executions/types";
import { emailTriggerChannel } from "@/inngest/channels/email-trigger";

type EmailTriggerData = Record<string, unknown>;

/**
 * The inbound-email trigger. When a prospect replies, the Resend webhook emits
 * `email/reply.received`, the `email-receiver` function matches the reply to a
 * lead and runs any workflow containing this node with `reply` (and `lead`) in
 * context. This executor is an identity pass-through.
 */
export const emailTriggerExecutor: NodeExecutor<EmailTriggerData> = async ({
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(emailTriggerChannel().status({ nodeId, status: "loading" }));

  try {
    const result = await step.run(
      `email-trigger-${nodeId}`,
      async () => context,
    );
    await publish(emailTriggerChannel().status({ nodeId, status: "success" }));
    return result;
  } catch (error) {
    await publish(emailTriggerChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
