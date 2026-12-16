"use client";

import { createId } from "@paralleldrive/cuid2";
import { useReactFlow } from "@xyflow/react";
import {
  CalendarClockIcon,
  ClockIcon,
  FileTextIcon,
  Globe2Icon,
  MailCheckIcon,
  MailIcon,
  MousePointer2Icon,
  ScanTextIcon,
  SearchIcon,
  TableIcon,
  TableRowsSplitIcon,
  UserRoundCheckIcon,
} from "lucide-react";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NodeType } from "@/generated/prisma/browser";
import { Separator } from "./ui/separator";

export type NodeTypeOption = {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }> | string;
};

const triggerNodes: NodeTypeOption[] = [
  {
    type: NodeType.MANUAL_TRIGGER,
    label: "Trigger Manually",
    description: "Manually trigger this node, ",
    icon: MousePointer2Icon,
  },

  {
    type: NodeType.GOOGLE_FORM_TRIGGER,
    label: "Google Form Trigger",
    description: "Trigger workflow when a Google Form is submitted",
    icon: "/googleform.svg",
  },

  {
    type: NodeType.STRIPE_TRIGGER,
    label: "Stripe Event",
    description: "Trigger workflow when stripe events occur",
    icon: "/logos/stripe.svg",
  },

  {
    type: NodeType.PAYSTACK_TRIGGER,
    label: "Paystack Event",
    description: "Trigger workflow when Paystack payment events occur",
    icon: "/logos/paystack.svg",
  },

  {
    type: NodeType.WHATSAPP_TRIGGER,
    label: "WhatsApp Message",
    description: "Trigger workflow when a WhatsApp message comes in",
    icon: "/logos/whatsapp.svg",
  },

  {
    type: NodeType.TELEGRAM_TRIGGER,
    label: "Telegram Message",
    description: "Trigger workflow when a Telegram message comes in",
    icon: "/logos/telegram.svg",
  },

  {
    type: NodeType.SLACK_TRIGGER,
    label: "Slack Message",
    description: "Trigger workflow when a Slack message comes in",
    icon: "/logos/slack.svg",
  },

  {
    type: NodeType.TABLE_TRIGGER,
    label: "For Each Table Row",
    description: "Run the workflow once for every row in a table",
    icon: TableRowsSplitIcon,
  },

  {
    type: NodeType.SCHEDULE_TRIGGER,
    label: "Schedule",
    description: "Run the workflow on a recurring schedule",
    icon: CalendarClockIcon,
  },

  {
    type: NodeType.EMAIL_TRIGGER,
    label: "Email Reply",
    description: "Run the workflow when a prospect replies to your email",
    icon: MailCheckIcon,
  },
];

const executionNodes: NodeTypeOption[] = [
  {
    type: NodeType.HTTP_REQUEST,
    label: "HTTP Request",
    description: "Send a HTTP request to an external API",
    icon: Globe2Icon,
  },

  {
    type: NodeType.GEMINI,
    label: "Gemini",
    description: "Use google gemini to generate text, images, and more",
    icon: "/logos/gemini.svg",
  },

  {
    type: NodeType.OPENAI,
    label: "OpenAI",
    description: "Use openai models to generate text, images, and more",
    icon: "/logos/openai.svg",
  },

  {
    type: NodeType.ANTHROPIC,
    label: "ANTHROPIC",
    description: "Use anthropic models to generate text, images, and more",
    icon: "/logos/anthropic.svg",
  },

  {
    type: NodeType.DISCORD,
    label: "Discord",
    description: " Manage and automate discord messages",
    icon: "/logos/discord.svg",
  },

  {
    type: NodeType.SLACK,
    label: "Slack",
    description: " Manage and automate slack messages",
    icon: "/logos/slack.svg",
  },

  {
    type: NodeType.SEND_EMAIL,
    label: "Send Email",
    description: "Send an email via Resend",
    icon: MailIcon,
  },

  {
    type: NodeType.GENERATE_RECEIPT,
    label: "Generate Receipt",
    description: "Generate a PDF receipt from workflow data",
    icon: FileTextIcon,
  },

  {
    type: NodeType.TABLE,
    label: "Table",
    description: "Insert or look up rows in a table",
    icon: TableIcon,
  },

  {
    type: NodeType.SEND_WHATSAPP,
    label: "Send WhatsApp",
    description: "Send a WhatsApp message via Twilio",
    icon: "/logos/whatsapp.svg",
  },

  {
    type: NodeType.SEND_TELEGRAM,
    label: "Send Telegram",
    description: "Send a Telegram message via a bot",
    icon: "/logos/telegram.svg",
  },

  {
    type: NodeType.OCR,
    label: "OCR",
    description: "Extract text from an image using AI vision",
    icon: ScanTextIcon,
  },

  {
    type: NodeType.ESCALATE,
    label: "Escalate",
    description: "Flag a lead for human review and pause until approved",
    icon: UserRoundCheckIcon,
  },

  {
    type: NodeType.WAIT,
    label: "Wait",
    description: "Pause the workflow for a set amount of time",
    icon: ClockIcon,
  },
];

interface NodeSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

const matchesSearch = (node: NodeTypeOption, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return (
    node.label.toLowerCase().includes(q) ||
    node.description.toLowerCase().includes(q)
  );
};

const NodeOptionRow = ({
  nodeType,
  onSelect,
}: {
  nodeType: NodeTypeOption;
  onSelect: (nodeType: NodeTypeOption) => void;
}) => {
  const Icon = nodeType.icon;
  return (
    <button
      type="button"
      className="w-full h-auto py-5 px-4 rounded-none cursor-pointer border-l-2 border-transparent bg-transparent text-left hover:border-l-primary"
      onClick={() => onSelect(nodeType)}
    >
      <div className="flex items-center gap-6 w-full overflow-hidden">
        {typeof Icon === "string" ? (
          <Image
            src={Icon}
            alt={nodeType.label}
            width={20}
            height={20}
            className="size-5 object-contain rounded-sm"
          />
        ) : (
          <Icon className="size-5" />
        )}
        <div className="flex flex-col items-start text-left">
          <span className="font-medium text-sm text-foreground">
            {nodeType.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {nodeType.description}
          </span>
        </div>
      </div>
    </button>
  );
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
    {children}
  </p>
);

export function NodeSelector({
  open,
  onOpenChange,
  children,
}: NodeSelectorProps) {
  const { setNodes, getNodes, screenToFlowPosition } = useReactFlow();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open) {
      setSearch("");
    }
  }, [open]);

  const handleNodeSelect = useCallback(
    (selection: NodeTypeOption) => {
      if (selection.type === NodeType.MANUAL_TRIGGER) {
        const nodes = getNodes();
        const hasManualTrigger = nodes.some(
          (node) => node.type === NodeType.MANUAL_TRIGGER,
        );

        if (hasManualTrigger) {
          toast.error("A manual trigger node already exists in this workflow.");
          return;
        }
      }

      if (selection.type === NodeType.TABLE_TRIGGER) {
        const nodes = getNodes();
        const hasTableTrigger = nodes.some(
          (node) => node.type === NodeType.TABLE_TRIGGER,
        );

        if (hasTableTrigger) {
          toast.error("A table trigger node already exists in this workflow.");
          return;
        }
      }

      if (
        selection.type === NodeType.SCHEDULE_TRIGGER ||
        selection.type === NodeType.EMAIL_TRIGGER
      ) {
        const nodes = getNodes();
        const hasTrigger = nodes.some((node) => node.type === selection.type);

        if (hasTrigger) {
          toast.error(
            `A ${selection.label.toLowerCase()} trigger node already exists in this workflow.`,
          );
          return;
        }
      }

      setNodes((nodes) => {
        const hasInitialTrigger = nodes.some(
          (node) => node.type === NodeType.INITIAL,
        );

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const flowPosition = screenToFlowPosition({
          x: centerX + (Math.random() - 0.5) * 200,
          y: centerY + (Math.random() - 0.5) * 200,
        });

        const newNode = {
          id: createId(),
          data: {},
          position: flowPosition,
          type: selection.type,
        };

        if (hasInitialTrigger) {
          return [newNode];
        }

        return [...nodes, newNode];
      });
      onOpenChange(false);
    },
    [setNodes, getNodes, screenToFlowPosition, onOpenChange],
  );

  const filteredTriggerNodes = triggerNodes.filter((node) =>
    matchesSearch(node, search),
  );
  const filteredExecutionNodes = executionNodes.filter((node) =>
    matchesSearch(node, search),
  );
  const hasResults =
    filteredTriggerNodes.length > 0 || filteredExecutionNodes.length > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>What triggers this workflow ?</SheetTitle>
          <SheetDescription>
            A trigger is an event that starts the workflow. You can choose from
            a variety of triggers to start your workflow.
          </SheetDescription>
        </SheetHeader>

        <div className="relative mt-4 mx-4">
          <SearchIcon className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search nodes..."
            className="bg-background border-border pl-8 shadow-none"
          />
        </div>

        {hasResults ? (
          <div className="mt-2">
            {filteredTriggerNodes.length > 0 && (
              <>
                <SectionLabel>Triggers</SectionLabel>
                {filteredTriggerNodes.map((nodeType) => (
                  <NodeOptionRow
                    key={nodeType.type}
                    nodeType={nodeType}
                    onSelect={handleNodeSelect}
                  />
                ))}
              </>
            )}

            {filteredTriggerNodes.length > 0 &&
              filteredExecutionNodes.length > 0 && (
                <Separator className="mx-4 my-2" />
              )}

            {filteredExecutionNodes.length > 0 && (
              <>
                <SectionLabel>Actions</SectionLabel>
                {filteredExecutionNodes.map((nodeType) => (
                  <NodeOptionRow
                    key={nodeType.type}
                    nodeType={nodeType}
                    onSelect={handleNodeSelect}
                  />
                ))}
              </>
            )}
          </div>
        ) : (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No nodes match &quot;{search.trim()}&quot;.
          </p>
        )}
      </SheetContent>
    </Sheet>
  );
}
