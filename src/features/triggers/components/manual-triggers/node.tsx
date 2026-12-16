import type { NodeProps } from "@xyflow/react";
import { MousePointerIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseTriggerNode } from "../base-trigger-node";

const ManualTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.ManualTriggerDialog),
  { ssr: false },
);

import { fetchNodeStatusRealtimeToken } from "@/features/executions/components/http-requests/actions";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";

export const ManualTriggerNode = memo((props: NodeProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "http-request-execution",
    topic: "status",
    refreshToken: fetchNodeStatusRealtimeToken,
  });

  return (
    <>
      {" "}
      <ManualTriggerDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <BaseTriggerNode
        {...props}
        icon={MousePointerIcon}
        name="Manual Trigger"
        description="Click to execute workflow"
        status={nodeStatus}
        onSettings={handleOpenSettings}
        // onDoubleClick={handleDoubleClick}
      />
    </>
  );
});
