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

interface SlackTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SlackTriggerDialog = ({
  open,
  onOpenChange,
}: SlackTriggerDialogProps) => {
  const params = useParams();
  const workflowId = params?.workflowId as string;

  const baseURL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const webhookUrl = `${baseURL}/api/webhooks/slack?workflowId=${workflowId}`;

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
          <DialogTitle>Slack Trigger Configuration</DialogTitle>
          <DialogDescription>
            Point Slack Events at this webhook to trigger a workflow on incoming
            messages.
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
              <li>Create a Slack app at api.slack.com/apps.</li>
              <li>Enable Event Subscriptions and set the Request URL above.</li>
              <li>Subscribe to message events (e.g. message.channels).</li>
              <li>Install the app to your workspace.</li>
              <li>
                Invite the app to a channel — messages there will trigger the
                workflow.
              </li>
            </ol>
          </div>
          <div className="rounded-lg bg-muted p-4 space-y-3">
            <h4 className="font-medium text-sm">Available Variables</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{slack.text}}"}
                </code>{" "}
                - Message text
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{slack.user}}"}
                </code>{" "}
                - User ID
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{slack.channel}}"}
                </code>{" "}
                - Channel ID
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{json slack}}"}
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
