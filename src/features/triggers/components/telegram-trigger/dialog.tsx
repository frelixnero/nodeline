"use client";

import { CopyIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface TelegramTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TelegramTriggerDialog = ({
  open,
  onOpenChange,
}: TelegramTriggerDialogProps) => {
  const params = useParams();
  const workflowId = params?.workflowId as string;

  const baseURL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const webhookUrl = `${baseURL}/api/webhooks/telegram?workflowId=${workflowId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      toast.success("Webhook URL copied to clipboard");
    } catch {
      toast.error("Failed to copy webhook URL");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Telegram Trigger Configuration</DialogTitle>
          <DialogDescription>
            Route incoming Telegram bot messages to this webhook to trigger a
            workflow.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="webhook-url">Webhook URL</label>
            <div className="flex gap-2">
              <Input
                id="webhook-url"
                value={webhookUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={copyToClipboard}
              >
                <CopyIcon className="size-4" />
              </Button>
            </div>
          </div>
          <div className="rounded-lg bg-muted p-4 space-y-2">
            <h4 className="font-medium text-sm">Instructions</h4>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Create a bot with @BotFather and copy its token.</li>
              <li>Add the token as a &quot;Telegram&quot; credential.</li>
              <li>
                Set the webhook by opening:{" "}
                <code className="break-all text-xs">
                  https://api.telegram.org/bot&lt;TOKEN&gt;/setWebhook?url=
                  {webhookUrl}
                </code>
              </li>
              <li>Send a message to your bot to test it.</li>
            </ol>
            <p className="text-xs text-muted-foreground">
              Telegram webhooks require a public HTTPS URL — use a tunnel (e.g.
              ngrok) when developing locally.
            </p>
          </div>
          <div className="rounded-lg bg-muted p-4 space-y-3">
            <h4 className="font-medium text-sm">Available Variables</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{telegram.chatId}}"}
                </code>{" "}
                - Chat ID
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{telegram.text}}"}
                </code>{" "}
                - Message text
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{telegram.firstName}}"}
                </code>{" "}
                - Sender&apos;s first name
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{telegram.username}}"}
                </code>{" "}
                - Sender&apos;s username
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{json telegram}}"}
                </code>{" "}
                - Full payload as JSON
              </li>
            </ul>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
};
