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

interface WhatsappTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const WhatsappTriggerDialog = ({
  open,
  onOpenChange,
}: WhatsappTriggerDialogProps) => {
  const params = useParams();
  const workflowId = params?.workflowId as string;

  const baseURL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const webhookUrl = `${baseURL}/api/webhooks/whatsapp?workflowId=${workflowId}`;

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
          <DialogTitle>WhatsApp Trigger Configuration</DialogTitle>
          <DialogDescription>
            Point your Twilio WhatsApp number at this webhook to trigger a
            workflow on every incoming message.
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
              <li>Open your Twilio Console.</li>
              <li>Go to Messaging → WhatsApp (your number or the sandbox).</li>
              <li>
                Paste the webhook URL above into the &quot;When a message comes
                in&quot; field.
              </li>
              <li>Set the method to HTTP POST.</li>
              <li>Save your changes.</li>
            </ol>
          </div>
          <div className="rounded-lg bg-muted p-4 space-y-3">
            <h4 className="font-medium text-sm">Available Variables</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.from}}"}
                </code>{" "}
                - Sender (e.g. whatsapp:+234…)
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.fromPhone}}"}
                </code>{" "}
                - Sender phone number
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.body}}"}
                </code>{" "}
                - Message text
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.profileName}}"}
                </code>{" "}
                - Sender&apos;s WhatsApp name
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.messageSid}}"}
                </code>{" "}
                - Message ID
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{whatsapp.mediaUrl}}"}
                </code>{" "}
                - Media URL (if an image/file was sent)
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{json whatsapp}}"}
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
