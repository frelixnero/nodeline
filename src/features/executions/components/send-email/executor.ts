import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import ky from "ky";
import { toNonRetriableError } from "@/features/executions/lib/ai-errors";
import { withRetries } from "@/features/executions/lib/retry";
import type { NodeExecutor } from "@/features/executions/types";
import { sendEmailChannel } from "@/inngest/channels/send-email";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type SendEmailData = {
  variableName?: string;
  credentialId: string;
  from?: string;
  to?: string;
  subject?: string;
  html?: string;
  text?: string;
  replyTo?: string;
  listUnsubscribe?: string;
  attachmentVariable?: string;
  retries?: number;
};

export const sendEmailExecutor: NodeExecutor<SendEmailData> = async ({
  data,
  nodeId,
  context,
  userId,
  step,
  publish,
}) => {
  await publish(sendEmailChannel().status({ nodeId, status: "loading" }));

  if (!data.credentialId) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Email Node: Credential is missing");
  }

  if (!data.to) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Email Node: Recipient is missing");
  }

  if (!data.subject) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Email Node: Subject is missing");
  }

  if (!data.html) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Email Node: Body is missing");
  }

  const credential = await step.run(`get-credential-${nodeId}`, () => {
    return prisma.credential.findUnique({
      where: { id: data.credentialId, userId },
    });
  });

  if (!credential) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Email Node: Credential not found");
  }

  const apiKey = decrypt(credential.value);

  const to = Handlebars.compile(data.to)(context);
  const subject = Handlebars.compile(data.subject)(context);
  const html = Handlebars.compile(data.html)(context);
  const from = data.from || "Nodeline <onboarding@resend.dev>";
  const replyTo = data.replyTo
    ? Handlebars.compile(data.replyTo)(context)
    : undefined;
  const text = data.text ? Handlebars.compile(data.text)(context) : undefined;
  const listUnsubscribe = data.listUnsubscribe
    ? Handlebars.compile(data.listUnsubscribe)(context)
    : undefined;

  const attachments: { filename: string; content: string }[] = [];
  if (data.attachmentVariable) {
    const attachment = context[data.attachmentVariable];
    if (attachment && typeof attachment === "object") {
      const att = attachment as { pdfBase64?: string; filename?: string };
      if (att.pdfBase64) {
        attachments.push({
          filename: att.filename || "attachment.pdf",
          content: att.pdfBase64,
        });
      }
    }
  }

  try {
    const result = await step.run(`send-email-${nodeId}`, async () => {
      return await withRetries(async () => {
        const response = await ky.post("https://api.resend.com/emails", {
          headers: { Authorization: `Bearer ${apiKey}` },
          json: {
            from,
            to,
            subject,
            html,
            ...(replyTo ? { reply_to: replyTo } : {}),
            ...(text ? { text } : {}),
            ...(listUnsubscribe
              ? { headers: { "List-Unsubscribe": listUnsubscribe } }
              : {}),
            ...(attachments.length ? { attachments } : {}),
          },
        });
        return response.json() as Promise<{ id?: string }>;
      }, data.retries ?? 0);
    });

    await publish(sendEmailChannel().status({ nodeId, status: "success" }));

    return {
      ...context,
      [data.variableName || "email"]: {
        sent: true,
        id: result?.id ?? null,
      },
    };
  } catch (error) {
    await publish(sendEmailChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
