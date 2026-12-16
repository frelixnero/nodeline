"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EmailTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EmailTriggerDialog = ({
  open,
  onOpenChange,
}: EmailTriggerDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Email Reply Trigger</DialogTitle>
          <DialogDescription>
            Runs this workflow when a prospect replies to your outreach. The
            reply is available as {"{{reply}}"} and the matched lead as{" "}
            {"{{lead}}"}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm text-muted-foreground">
          No configuration needed. Replies are matched automatically via the
          Reply-To address on your Send Email node.
        </div>
      </DialogContent>
    </Dialog>
  );
};
