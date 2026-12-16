import type { NodeTypes } from "@xyflow/react";
import { InitialNode } from "@/components/initial-node";
import { AnthropicNode } from "@/features/executions/components/anthropic/node";
import { DiscordNode } from "@/features/executions/components/discord/node";
import { EscalateNode } from "@/features/executions/components/escalate/node";
import { GeminiNode } from "@/features/executions/components/gemini/node";
import { GenerateReceiptNode } from "@/features/executions/components/generate-receipt/node";
import { HttpRequestNode } from "@/features/executions/components/http-requests/node";
import { OcrNode } from "@/features/executions/components/ocr/node";
import { OpenAINode } from "@/features/executions/components/openai/node";
import { SendEmailNode } from "@/features/executions/components/send-email/node";
import { SendTelegramNode } from "@/features/executions/components/send-telegram/node";
import { SendWhatsappNode } from "@/features/executions/components/send-whatsapp/node";
import { SlackNode } from "@/features/executions/components/slack/node";
import { TableNode } from "@/features/executions/components/table/node";
import { WaitNode } from "@/features/executions/components/wait/node";
import { EmailTriggerNode } from "@/features/triggers/components/email-trigger/node";
import { GoogleFormTriggerNode } from "@/features/triggers/components/google-form-trigger/node";
import { ManualTriggerNode } from "@/features/triggers/components/manual-triggers/node";
import { PaystackTriggerNode } from "@/features/triggers/components/paystack-trigger/node";
import { ScheduleTriggerNode } from "@/features/triggers/components/schedule-trigger/node";
import { SlackTriggerNode } from "@/features/triggers/components/slack-trigger/node";
import { StripeTriggerNode } from "@/features/triggers/components/stripe-trigger/node";
import { TableTriggerNode } from "@/features/triggers/components/table-trigger/node";
import { TelegramTriggerNode } from "@/features/triggers/components/telegram-trigger/node";
import { WhatsappTriggerNode } from "@/features/triggers/components/whatsapp-trigger/node";
import { NodeType } from "@/generated/prisma/browser";

export const nodeComponents = {
  [NodeType.INITIAL]: InitialNode,
  [NodeType.MANUAL_TRIGGER]: ManualTriggerNode,
  [NodeType.HTTP_REQUEST]: HttpRequestNode,
  [NodeType.GOOGLE_FORM_TRIGGER]: GoogleFormTriggerNode,
  [NodeType.STRIPE_TRIGGER]: StripeTriggerNode,
  [NodeType.GEMINI]: GeminiNode, // Placeholder for Gemini Node
  [NodeType.OPENAI]: OpenAINode,
  [NodeType.ANTHROPIC]: AnthropicNode,
  [NodeType.DISCORD]: DiscordNode,
  [NodeType.SLACK]: SlackNode,
  [NodeType.PAYSTACK_TRIGGER]: PaystackTriggerNode,
  [NodeType.WHATSAPP_TRIGGER]: WhatsappTriggerNode,
  [NodeType.TELEGRAM_TRIGGER]: TelegramTriggerNode,
  [NodeType.SLACK_TRIGGER]: SlackTriggerNode,
  [NodeType.SEND_EMAIL]: SendEmailNode,
  [NodeType.GENERATE_RECEIPT]: GenerateReceiptNode,
  [NodeType.TABLE]: TableNode,
  [NodeType.SEND_WHATSAPP]: SendWhatsappNode,
  [NodeType.SEND_TELEGRAM]: SendTelegramNode,
  [NodeType.OCR]: OcrNode,
  [NodeType.TABLE_TRIGGER]: TableTriggerNode,
  [NodeType.ESCALATE]: EscalateNode,
  [NodeType.WAIT]: WaitNode,
  [NodeType.SCHEDULE_TRIGGER]: ScheduleTriggerNode,
  [NodeType.EMAIL_TRIGGER]: EmailTriggerNode,
} as const satisfies NodeTypes;

export type RegisteredNodeType = keyof typeof nodeComponents;
