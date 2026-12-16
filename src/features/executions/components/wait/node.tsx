"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { ClockIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useState } from "react";
import { BaseExecutionNode } from "@/features/executions/components/base-execution-node";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchWaitRealtimeToken } from "./actions";
import type { WaitFormValues } from "./dialog";

const WaitDialog = dynamic(() => import("./dialog").then((m) => m.WaitDialog), {
  ssr: false,
});

type WaitNodeData = {
  duration?: string;
};

type WaitNodeType = Node<WaitNodeData>;

export const WaitNode = memo((props: NodeProps<WaitNodeType>) => {
  const { setNodes } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);
  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: WaitFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === props.id
          ? { ...node, data: { ...node.data, duration: values.duration } }
          : node,
      ),
    );
  };

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "wait-execution",
    topic: "status",
    refreshToken: fetchWaitRealtimeToken,
  });

  const nodeData = props.data as WaitNodeData;
  const description = `Wait ${nodeData?.duration || "24h"}`;

  return (
    <>
      <WaitDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={ClockIcon}
        name="Wait"
        description={description}
        status={nodeStatus}
        onDoubleClick={handleOpenSettings}
        onSettings={handleOpenSettings}
      />
    </>
  );
});

WaitNode.displayName = "WaitNode";
