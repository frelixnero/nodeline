import {
  CalendarClockIcon,
  ClockIcon,
  FileTextIcon,
  Globe2Icon,
  MailCheckIcon,
  MailIcon,
  MousePointer2Icon,
  PlayIcon,
  ScanTextIcon,
  TableIcon,
  TableRowsSplitIcon,
  UserRoundCheckIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import { NodeType } from "@/generated/prisma/browser";

export type NodeTypeMeta = {
  label: string;
  icon: string | ComponentType<{ className?: string }>;
};

/**
 * Shared, concise labels + icons for every node type. Used by the workflow
 * cards (and available for any other UI that needs a node-type summary).
 */
export const NODE_TYPE_META: Record<NodeType, NodeTypeMeta> = {
  [NodeType.INITIAL]: { label: "Start", icon: PlayIcon },
  [NodeType.MANUAL_TRIGGER]: {
    label: "Manual Trigger",
    icon: MousePointer2Icon,
  },
  [NodeType.HTTP_REQUEST]: { label: "HTTP Request", icon: Globe2Icon },
  [NodeType.GOOGLE_FORM_TRIGGER]: {
    label: "Google Form",
    icon: "/googleform.svg",
  },
  [NodeType.STRIPE_TRIGGER]: { label: "Stripe", icon: "/logos/stripe.svg" },
  [NodeType.GEMINI]: { label: "Gemini", icon: "/logos/gemini.svg" },
  [NodeType.ANTHROPIC]: { label: "Anthropic", icon: "/logos/anthropic.svg" },
  [NodeType.OPENAI]: { label: "OpenAI", icon: "/logos/openai.svg" },
  [NodeType.DISCORD]: { label: "Discord", icon: "/logos/discord.svg" },
  [NodeType.SLACK]: { label: "Slack", icon: "/logos/slack.svg" },
  [NodeType.PAYSTACK_TRIGGER]: {
    label: "Paystack",
    icon: "/logos/paystack.svg",
  },
  [NodeType.WHATSAPP_TRIGGER]: {
    label: "WhatsApp",
    icon: "/logos/whatsapp.svg",
  },
  [NodeType.TELEGRAM_TRIGGER]: {
    label: "Telegram",
    icon: "/logos/telegram.svg",
  },
  [NodeType.SLACK_TRIGGER]: {
    label: "Slack Trigger",
    icon: "/logos/slack.svg",
  },
  [NodeType.SEND_EMAIL]: { label: "Send Email", icon: MailIcon },
  [NodeType.GENERATE_RECEIPT]: { label: "Receipt", icon: FileTextIcon },
  [NodeType.TABLE]: { label: "Table", icon: TableIcon },
  [NodeType.SEND_WHATSAPP]: {
    label: "Send WhatsApp",
    icon: "/logos/whatsapp.svg",
  },
  [NodeType.SEND_TELEGRAM]: {
    label: "Send Telegram",
    icon: "/logos/telegram.svg",
  },
  [NodeType.OCR]: { label: "OCR", icon: ScanTextIcon },
  [NodeType.TABLE_TRIGGER]: {
    label: "For Each Table Row",
    icon: TableRowsSplitIcon,
  },
  [NodeType.ESCALATE]: {
    label: "Escalate",
    icon: UserRoundCheckIcon,
  },
  [NodeType.WAIT]: {
    label: "Wait",
    icon: ClockIcon,
  },
  [NodeType.SCHEDULE_TRIGGER]: {
    label: "Schedule",
    icon: CalendarClockIcon,
  },
  [NodeType.EMAIL_TRIGGER]: {
    label: "Email Reply",
    icon: MailCheckIcon,
  },
};
