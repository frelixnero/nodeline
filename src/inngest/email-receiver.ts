import { NodeType } from "@/generated/prisma/enums";
import prisma from "@/lib/db";
import { inngest } from "./client";
import { sendWorkflowExecutions } from "./utils";

type EmailReplyReceived = {
  name: "email/reply.received";
  data: {
    userId: string;
    reply: Record<string, unknown>;
    lead?: Record<string, unknown> | null;
    leadRowId?: string | null;
  };
};

/**
 * Receives matched inbound replies and runs every workflow (for the owning
 * user) that contains an EMAIL_TRIGGER node, seeding each execution's context
 * with `reply` and the matched `lead`.
 */
export const emailReceiver = inngest.createFunction(
  { id: "email-receiver", name: "Email Reply Receiver" },
  { event: "email/reply.received" },
  async ({ event, step }) => {
    const { userId, reply, lead, leadRowId } = (event as EmailReplyReceived)
      .data;

    if (!userId) {
      return { triggered: 0 };
    }

    const workflows = await step.run("find-reply-workflows", () =>
      prisma.workFLow.findMany({
        where: { userId, nodes: { some: { type: NodeType.EMAIL_TRIGGER } } },
        select: { id: true },
      }),
    );

    if (workflows.length === 0) {
      return { triggered: 0 };
    }

    await step.run("trigger-reply-workflows", async () => {
      await sendWorkflowExecutions(
        workflows.map((workflow) => ({
          workflowId: workflow.id,
          initialData: {
            reply,
            ...(lead ? { lead } : {}),
            ...(leadRowId ? { leadRowId } : {}),
          },
        })),
      );
    });

    return { triggered: workflows.length };
  },
);
