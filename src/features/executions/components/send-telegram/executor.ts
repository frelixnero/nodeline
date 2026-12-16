import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import ky from "ky";
import { toNonRetriableError } from "@/features/executions/lib/ai-errors";
import { withRetries } from "@/features/executions/lib/retry";
import type { NodeExecutor } from "@/features/executions/types";
import { sendTelegramChannel } from "@/inngest/channels/send-telegram";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type SendTelegramData = {
  variableName?: string;
  credentialId: string;
  chatId?: string;
  text?: string;
  retries?: number;
};

export const sendTelegramExecutor: NodeExecutor<SendTelegramData> = async ({
  data,
  nodeId,
  context,
  userId,
  step,
  publish,
}) => {
  await publish(sendTelegramChannel().status({ nodeId, status: "loading" }));

  if (!data.credentialId) {
    await publish(sendTelegramChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Telegram Node: Credential is missing");
  }
  if (!data.chatId) {
    await publish(sendTelegramChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Telegram Node: Chat ID is missing");
  }
  if (!data.text) {
    await publish(sendTelegramChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Telegram Node: Message text is missing");
  }

  const credential = await step.run(`get-credential-${nodeId}`, () => {
    return prisma.credential.findUnique({
      where: { id: data.credentialId, userId },
    });
  });

  if (!credential) {
    await publish(sendTelegramChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("Telegram Node: Credential not found");
  }

  const botToken = decrypt(credential.value);
  const chatId = Handlebars.compile(data.chatId)(context);
  const text = Handlebars.compile(data.text)(context);

  try {
    const result = await step.run(`send-telegram-${nodeId}`, async () => {
      return await withRetries(async () => {
        const response = await ky.post(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            json: { chat_id: chatId, text },
          },
        );
        return response.json() as Promise<{
          ok?: boolean;
          result?: { message_id?: number };
        }>;
      }, data.retries ?? 0);
    });

    await publish(sendTelegramChannel().status({ nodeId, status: "success" }));

    return {
      ...context,
      [data.variableName || "telegram"]: {
        sent: true,
        ok: result?.ok ?? false,
        messageId: result?.result?.message_id ?? null,
      },
    };
  } catch (error) {
    await publish(sendTelegramChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
