import type { NodeProps } from "@xyflow/react";
import { MailCheckIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { BaseTriggerNode } from "@/features/triggers/components/base-trigger-node";
import { fetchEmailTriggerRealtimeToken } from "./actions";

const EmailTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.EmailTriggerDialog),
  { ssr: false },
);

export const EmailTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "email-trigger-execution",
    topic: "status",
    refreshToken: fetchEmailTriggerRealtimeToken,
  });

  return (
    <>
      <EmailTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon={MailCheckIcon}
        name="Email Reply"
        description="Run when a prospect replies"
        status={nodeStatus}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

EmailTriggerNode.displayName = "EmailTriggerNode";
