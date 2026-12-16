import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { CalendarClockIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/executions/hooks/use-node-status";
import { BaseTriggerNode } from "@/features/triggers/components/base-trigger-node";
import { fetchScheduleTriggerRealtimeToken } from "./actions";
import type { ScheduleTriggerFormValues } from "./dialog";

const ScheduleTriggerDialog = dynamic(
  () => import("./dialog").then((m) => m.ScheduleTriggerDialog),
  { ssr: false },
);

type ScheduleTriggerNodeData = {
  enabled?: boolean;
  frequency?: string;
  timeOfDay?: string;
  timezone?: string;
};

type ScheduleTriggerNodeType = Node<ScheduleTriggerNodeData>;

export const ScheduleTriggerNode = memo(
  (props: NodeProps<ScheduleTriggerNodeType>) => {
    const { setNodes } = useReactFlow();
    const [dialogOpen, setDialogOpen] = useState(false);
    const handleOpenSettings = () => setDialogOpen(true);

    const handleSubmit = (values: ScheduleTriggerFormValues) => {
      setNodes((nodes) =>
        nodes.map((node) =>
          node.id === props.id
            ? {
                ...node,
                data: {
                  ...node.data,
                  enabled: values.enabled,
                  frequency: values.frequency,
                  timeOfDay: values.timeOfDay,
                  timezone: values.timezone,
                },
              }
            : node,
        ),
      );
    };

    const nodeStatus = useNodeStatus({
      nodeId: props.id,
      channel: "schedule-trigger-execution",
      topic: "status",
      refreshToken: fetchScheduleTriggerRealtimeToken,
    });

    const nodeData = props.data as ScheduleTriggerNodeData;
    const description =
      nodeData?.enabled === false
        ? "Paused"
        : nodeData?.frequency
          ? `Runs ${nodeData.frequency}`
          : "Not Configured";

    return (
      <>
        <ScheduleTriggerDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleSubmit}
          defaultValues={nodeData}
        />
        <BaseTriggerNode
          {...props}
          icon={CalendarClockIcon}
          name="Schedule"
          description={description}
          status={nodeStatus}
          onSettings={handleOpenSettings}
        />
      </>
    );
  },
);

ScheduleTriggerNode.displayName = "ScheduleTriggerNode";
