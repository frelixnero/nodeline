import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import ky from "ky";
import { toNonRetriableError } from "@/features/executions/lib/ai-errors";
import { withRetries } from "@/features/executions/lib/retry";
import type { NodeExecutor } from "@/features/executions/types";
import { sendWhatsappChannel } from "@/inngest/channels/send-whatsapp";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type SendWhatsappData = {
  variableName?: string;
  credentialId: string;
  accountSid?: string;
  from?: string;
  to?: string;
  body?: string;
  retries?: number;
};

const toWhatsapp = (value: string) =>
  value.startsWith("whatsapp:") ? value : `whatsapp:${value}`;

export const sendWhatsappExecutor: NodeExecutor<SendWhatsappData> = async ({
  data,
  nodeId,
  context,
  userId,
  step,
  publish,
}) => {
  await publish(sendWhatsappChannel().status({ nodeId, status: "loading" }));

  if (!data.credentialId) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Credential is missing");
  }
  if (!data.accountSid) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Account SID is missing");
  }
  if (!data.from) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Sender number is missing");
  }
  if (!data.to) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Recipient is missing");
  }
  if (!data.body) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Message body is missing");
  }

  const credential = await step.run(`get-credential-${nodeId}`, () => {
    return prisma.credential.findUnique({
      where: { id: data.credentialId, userId },
    });
  });

  if (!credential) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("WhatsApp Node: Credential not found");
  }

  const authToken = decrypt(credential.value);

  const accountSid = data.accountSid;
  const from = toWhatsapp(data.from);
  const to = toWhatsapp(Handlebars.compile(data.to)(context));
  const body = Handlebars.compile(data.body)(context);
  const authorization = `Basic ${Buffer.from(
    `${accountSid}:${authToken}`,
  ).toString("base64")}`;

  try {
    const result = await step.run(`send-whatsapp-${nodeId}`, async () => {
      return await withRetries(async () => {
        const response = await ky.post(
          `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
          {
            headers: { Authorization: authorization },
            body: new URLSearchParams({ To: to, From: from, Body: body }),
          },
        );
        return response.json() as Promise<{ sid?: string; status?: string }>;
      }, data.retries ?? 0);
    });

    await publish(sendWhatsappChannel().status({ nodeId, status: "success" }));

    return {
      ...context,
      [data.variableName || "whatsapp"]: {
        sent: true,
        sid: result?.sid ?? null,
        status: result?.status ?? null,
      },
    };
  } catch (error) {
    await publish(sendWhatsappChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
