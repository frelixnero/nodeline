import { NonRetriableError } from "inngest";
import { emailTriggerExecutor } from "@/features/triggers/components/email-trigger/executor";
import { googleFormTriggerExecutor } from "@/features/triggers/components/google-form-trigger/executor";
import { manualTriggerExecutor } from "@/features/triggers/components/manual-triggers/executor";
import { paystackTriggerExecutor } from "@/features/triggers/components/paystack-trigger/executor";
import { scheduleTriggerExecutor } from "@/features/triggers/components/schedule-trigger/executor";
import { slackTriggerExecutor } from "@/features/triggers/components/slack-trigger/executor";
import { stripeTriggerExecutor } from "@/features/triggers/components/stripe-trigger/executor";
import { tableTriggerExecutor } from "@/features/triggers/components/table-trigger/executor";
import { telegramTriggerExecutor } from "@/features/triggers/components/telegram-trigger/executor";
import { whatsappTriggerExecutor } from "@/features/triggers/components/whatsapp-trigger/executor";
import { NodeType } from "@/generated/prisma/enums";
import { AnthropicExecutor } from "../components/anthropic/executor";
import { DiscordExecutor } from "../components/discord/executor";
import { escalateExecutor } from "../components/escalate/executor";
import { geminiExecutor } from "../components/gemini/executor";
import { generateReceiptExecutor } from "../components/generate-receipt/executor";
import { HTTPRequestExecutor } from "../components/http-requests/executor";
import { ocrExecutor } from "../components/ocr/executor";
import { openAIExecutor } from "../components/openai/executor";
import { sendEmailExecutor } from "../components/send-email/executor";
import { sendTelegramExecutor } from "../components/send-telegram/executor";
import { sendWhatsappExecutor } from "../components/send-whatsapp/executor";
import { SlackExecutor } from "../components/slack/executor";
import { tableExecutor } from "../components/table/executor";
import { waitExecutor } from "../components/wait/executor";
import type { NodeExecutor } from "../types";

export const executorRegistry: Record<NodeType, NodeExecutor> = {
  [NodeType.MANUAL_TRIGGER]: manualTriggerExecutor,
  [NodeType.HTTP_REQUEST]: HTTPRequestExecutor,
  [NodeType.INITIAL]: manualTriggerExecutor,
  [NodeType.GOOGLE_FORM_TRIGGER]: googleFormTriggerExecutor,
  [NodeType.STRIPE_TRIGGER]: stripeTriggerExecutor, // Placeholder executor for Stripe Trigger
  [NodeType.GEMINI]: geminiExecutor, // Placeholder executor for Gemini
  [NodeType.ANTHROPIC]: AnthropicExecutor, // Placeholder executor for Anthropic
  [NodeType.OPENAI]: openAIExecutor,
  [NodeType.DISCORD]: DiscordExecutor,
  [NodeType.SLACK]: SlackExecutor,
  [NodeType.PAYSTACK_TRIGGER]: paystackTriggerExecutor,
  [NodeType.WHATSAPP_TRIGGER]: whatsappTriggerExecutor,
  [NodeType.TELEGRAM_TRIGGER]: telegramTriggerExecutor,
  [NodeType.SLACK_TRIGGER]: slackTriggerExecutor,
  [NodeType.SEND_EMAIL]: sendEmailExecutor,
  [NodeType.GENERATE_RECEIPT]: generateReceiptExecutor,
  [NodeType.TABLE]: tableExecutor,
  [NodeType.SEND_WHATSAPP]: sendWhatsappExecutor,
  [NodeType.SEND_TELEGRAM]: sendTelegramExecutor,
  [NodeType.OCR]: ocrExecutor,
  [NodeType.TABLE_TRIGGER]: tableTriggerExecutor,
  [NodeType.ESCALATE]: escalateExecutor,
  [NodeType.WAIT]: waitExecutor,
  [NodeType.SCHEDULE_TRIGGER]: scheduleTriggerExecutor,
  [NodeType.EMAIL_TRIGGER]: emailTriggerExecutor,
};

export const getExecutor = (type: NodeType): NodeExecutor => {
  const executor = executorRegistry[type];
  if (!executor) {
    throw new Error(`No executor found for node type: ${type}`);
  }

  return executor;
};
