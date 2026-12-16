import { createId } from "@paralleldrive/cuid2";
import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import ky from "ky";
import { withRetries } from "@/features/executions/lib/retry";
import type { NodeExecutor } from "@/features/executions/types";
import { EscalationStatus } from "@/generated/prisma/enums";
import { escalateChannel } from "@/inngest/channels/escalate";
import prisma from "@/lib/db";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

const SLACK_MESSAGE_LIMIT = 40000;
const DISCORD_MESSAGE_LIMIT = 2000;

type EscalateData = {
  variableName?: string;
  title?: string;
  leadVariable?: string;
  condition?: string;
  slackWebhook?: string;
  discordWebhook?: string;
  timeout?: string;
  retries?: number;
};

const buildMessage = (title: string, lead: unknown): string => {
  const leadSummary = JSON.stringify(lead, null, 2) ?? "{}";
  return `🔔 Lead needs your review: ${title}\n\n${leadSummary}`;
};

const isTruthy = (value: string): boolean => {
  const v = value.trim().toLowerCase();
  return !["", "false", "0", "no", "null", "undefined"].includes(v);
};

export const escalateExecutor: NodeExecutor<EscalateData> = async ({
  data,
  nodeId,
  context,
  userId,
  workflowId,
  step,
  publish,
}) => {
  await publish(escalateChannel().status({ nodeId, status: "loading" }));

  if (!data.variableName) {
    await publish(escalateChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Escalate Node: Variable Name is missing");
  }

  // Optional condition gate: if present and it renders to a falsy value, skip
  // escalation entirely (no record, no notification, no pause) and continue.
  if (data.condition) {
    let conditionResult: string;
    try {
      conditionResult = Handlebars.compile(data.condition)(context);
    } catch (error) {
      await publish(escalateChannel().status({ nodeId, status: "error" }));
      throw new NonRetriableError(
        `Escalate Node: failed to render condition template: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error },
      );
    }

    if (!isTruthy(conditionResult)) {
      await publish(escalateChannel().status({ nodeId, status: "success" }));
      return {
        ...context,
        [data.variableName as string]: {
          skipped: true,
          approved: false,
          decision: "skipped",
          escalationId: null,
        },
      };
    }
  }

  const escalationId = createId();
  const leadVariable = data.leadVariable || "lead";
  const lead = context[leadVariable] ?? context;
  const isReply = context.reply != null;

  let title: string;
  try {
    title = data.title ? Handlebars.compile(data.title)(context) : "Escalation";
  } catch (error) {
    await publish(escalateChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError(
      `Escalate Node: failed to render title template: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }

  // 1. Persist the escalation so the inbox can surface it immediately.
  await step.run(`create-escalation-${nodeId}`, () => {
    return prisma.escalation.create({
      data: {
        escalationId,
        title,
        lead: (lead ?? {}) as object,
        source: isReply ? "email_reply" : "workflow",
        ...(isReply ? { reply: context.reply as object } : {}),
        status: EscalationStatus.PENDING,
        workflowId,
        userId,
      },
    });
  });

  // 2. Notify via Slack and Discord (best-effort; a failed notification
  //    shouldn't abort the escalation itself).
  const message = buildMessage(title, lead);
  const slackWebhook = data.slackWebhook;
  const discordWebhook = data.discordWebhook;

  if (slackWebhook) {
    try {
      await step.run(`notify-slack-${nodeId}`, () =>
        withRetries(
          () =>
            ky.post(slackWebhook, {
              json: { text: message.slice(0, SLACK_MESSAGE_LIMIT) },
            }),
          data.retries ?? 0,
        ),
      );
    } catch {
      // ignore: notification is best-effort
    }
  }

  if (discordWebhook) {
    try {
      await step.run(`notify-discord-${nodeId}`, () =>
        withRetries(
          () =>
            ky.post(discordWebhook, {
              json: { content: message.slice(0, DISCORD_MESSAGE_LIMIT) },
            }),
          data.retries ?? 0,
        ),
      );
    } catch {
      // ignore: notification is best-effort
    }
  }

  // 3. Pause the workflow until a human approves or dismisses this lead.
  const resolution = await step.waitForEvent(`wait-escalation-${nodeId}`, {
    event: "escalation/resolved",
    if: `event.data.escalationId == "${escalationId}"`,
    timeout: data.timeout || "7d",
  });

  // `waitForEvent` resolves to the matched event (or `null` on timeout). The
  // decision lives in `data.decision`; also handle the case where the SDK
  // returns just the event payload directly.
  const payload = (resolution ?? {}) as unknown as {
    decision?: string;
    data?: { decision?: string };
  };
  const decision = payload?.decision ?? payload?.data?.decision ?? "timeout";
  const isTimeout = resolution === null;

  const finalStatus = isTimeout
    ? EscalationStatus.TIMED_OUT
    : decision === "dismiss"
      ? EscalationStatus.DISMISSED
      : EscalationStatus.APPROVED;

  await step.run(`resolve-escalation-${nodeId}`, () => {
    return prisma.escalation.update({
      where: { escalationId },
      data: {
        status: finalStatus,
        decision,
        resolvedAt: new Date(),
      },
    });
  });

  await publish(escalateChannel().status({ nodeId, status: "success" }));

  return {
    ...context,
    [data.variableName as string]: {
      approved: finalStatus === EscalationStatus.APPROVED,
      decision,
      escalationId,
    },
  };
};
