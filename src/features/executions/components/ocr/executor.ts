import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText, type LanguageModel } from "ai";
import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import {
  AI_REQUEST_TIMEOUT_MS,
  toNonRetriableError,
} from "@/features/executions/lib/ai-errors";
import type { NodeExecutor } from "@/features/executions/types";
import { CredentialType } from "@/generated/prisma/enums";
import { ocrChannel } from "@/inngest/channels/ocr";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";

Handlebars.registerHelper("json", (context) => {
  return new Handlebars.SafeString(JSON.stringify(context, null, 2));
});

type OcrData = {
  variableName?: string;
  credentialId?: string;
  model?: string;
  image?: string;
  prompt?: string;
  retries?: number;
};

const DEFAULT_MODELS: Record<string, string> = {
  [CredentialType.OPENAI]: "gpt-4o-mini",
  [CredentialType.ANTHROPIC]: "claude-sonnet-4-5",
  [CredentialType.GEMINI]: "gemini-2.0-flash",
};

export const ocrExecutor: NodeExecutor<OcrData> = async ({
  data,
  nodeId,
  context,
  userId,
  step,
  publish,
}) => {
  await publish(ocrChannel().status({ nodeId, status: "loading" }));

  if (!data.variableName) {
    await publish(ocrChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("OCR Node: Variable Name is missing");
  }
  if (!data.credentialId) {
    await publish(ocrChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("OCR Node: Credential is missing");
  }
  if (!data.image) {
    await publish(ocrChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("OCR Node: Image is missing");
  }

  const credential = await step.run(`get-credential-${nodeId}`, () => {
    return prisma.credential.findUnique({
      where: { id: data.credentialId, userId },
    });
  });

  if (!credential) {
    await publish(ocrChannel().status({ nodeId, status: "error" }));
    throw new NonRetriableError("OCR Node: Credential not found");
  }

  const apiKey = decrypt(credential.value);
  const image = Handlebars.compile(data.image)(context);
  const prompt = data.prompt
    ? Handlebars.compile(data.prompt)(context)
    : "Extract all the text from this image.";

  const modelName =
    data.model || DEFAULT_MODELS[credential.type] || "gpt-4o-mini";

  const getModel = (): LanguageModel => {
    switch (credential.type) {
      case CredentialType.OPENAI:
        return createOpenAI({ apiKey })(modelName);
      case CredentialType.ANTHROPIC:
        return createAnthropic({ apiKey })(modelName);
      case CredentialType.GEMINI:
        return createGoogleGenerativeAI({ apiKey })(modelName);
      default:
        throw new NonRetriableError(
          "OCR Node: Credential type is not a supported AI provider",
        );
    }
  };

  const model = getModel();

  try {
    const { steps } = await step.ai.wrap(
      `ocr-generate-text-${nodeId}`,
      async (args: Parameters<typeof generateText>[0]) => {
        try {
          return await generateText({
            ...args,
            abortSignal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
          });
        } catch (error) {
          // Throw inside the step so Inngest does not retry permanent errors.
          throw toNonRetriableError(error);
        }
      },
      {
        model,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image", image },
            ],
          },
        ],
        maxRetries: data.retries ?? 0,
        experimental_telemetry: {
          isEnabled: true,
          recordInputs: true,
          recordOutputs: true,
        },
      },
    );

    const text =
      steps[0].content[0].type === "text" ? steps[0].content[0].text : "";

    await publish(ocrChannel().status({ nodeId, status: "success" }));

    return {
      ...context,
      [data.variableName]: { text },
    };
  } catch (error) {
    await publish(ocrChannel().status({ nodeId, status: "error" }));
    throw toNonRetriableError(error);
  }
};
