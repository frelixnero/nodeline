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

interface PaystackTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PaystackTriggerDialog = ({
  open,
  onOpenChange,
}: PaystackTriggerDialogProps) => {
  const params = useParams();
  const workflowId = params?.workflowId as string;

  const baseURL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const webhookUrl = `${baseURL}/api/webhooks/paystack?workflowId=${workflowId}`;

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
          <DialogTitle>Paystack Trigger Configuration</DialogTitle>
          <DialogDescription>
            Use this webhook in your Paystack dashboard to trigger a workflow on
            payment events.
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
              <li>Open your Paystack dashboard.</li>
              <li>Go to Settings → API Keys &amp; Webhooks.</li>
              <li>Paste the webhook URL above into the Webhook URL field.</li>
              <li>Select the events to listen for (e.g. charge.success).</li>
              <li>Save your changes.</li>
            </ol>
          </div>
          <div className="rounded-lg bg-muted p-4 space-y-3">
            <h4 className="font-medium text-sm">Available Variables</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{paystack.event}}"}
                </code>{" "}
                - Event type (e.g. charge.success)
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{paystack.reference}}"}
                </code>{" "}
                - Transaction reference
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{paystack.amount}}"}
                </code>{" "}
                - Amount (in kobo)
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{paystack.currency}}"}
                </code>{" "}
                - Currency
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{paystack.customer.email}}"}
                </code>{" "}
                - Customer email
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{json paystack}}"}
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
