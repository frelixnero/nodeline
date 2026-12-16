import type { NodeProps } from "@xyflow/react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { PAYSTACK_TRIGGER_CHANNEL_NAME } from "@/inngest/channels/paystack-trigger";
import { BaseTriggerNode } from "../base-trigger-node";
import { fetchPaystackTriggerRealtimeToken } from "./actions";

const PaystackTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.PaystackTriggerDialog),
  { ssr: false },
);

export const PaystackTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: PAYSTACK_TRIGGER_CHANNEL_NAME,
    topic: "status",
    refreshToken: fetchPaystackTriggerRealtimeToken,
  });

  return (
    <>
      <PaystackTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon="/logos/paystack.svg"
        name="Paystack"
        description="When Paystack payment events occur, trigger a workflow"
        status={nodeStatus}
        onSettings={handleOpenSettings}
      />
    </>
  );
});
