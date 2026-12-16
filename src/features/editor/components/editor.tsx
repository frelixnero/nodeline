"use client";

import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  type Connection,
  Controls,
  type Edge,
  type EdgeChange,
  MarkerType,
  MiniMap,
  type Node,
  type NodeChange,
  Panel,
  ReactFlow,
} from "@xyflow/react";
import { useSetAtom } from "jotai";
import { useCallback, useMemo, useState } from "react";
import { ErrorView, LoadingView } from "@/components/entity-components";
import { WorkflowEdge } from "@/components/react-flow/workflow-edge";
import { nodeComponents } from "@/config/node-components";
import { useSuspenseWorkflow } from "@/features/workflows/hooks/use-workflow";
import { NodeType } from "@/generated/prisma/enums";
import { editorAtom } from "../store/atoms";
import { AddNodeButton } from "./add-node-button";
import { ExecuteWorkflowButton } from "./execute-workflow-button";

const edgeTypes = {
  workflow: WorkflowEdge,
};

const createEdgeMarker = () => ({
  type: MarkerType.ArrowClosed,
  width: 18,
  height: 18,
  color: "#b1b1b7",
});

const normalizeEdges = (edges: Edge[]): Edge[] => {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    type: "workflow",
    data: edge.data,
    animated: edge.animated,
    markerEnd: createEdgeMarker(),
  }));
};

export const EditorLoading = () => {
  return <LoadingView message="Loading editor..." />;
};

export const EditorError = () => {
  return <ErrorView message="Error loading editor." />;
};

export const Editor = ({ workflowId }: { workflowId: string }) => {
  const { data: workflow } = useSuspenseWorkflow(workflowId);

  const setEditorState = useSetAtom(editorAtom);

  const [nodes, setNodes] = useState<Node[]>(workflow.nodes);
  const [edges, setEdges] = useState<Edge[]>(
    normalizeEdges(workflow.edges as Edge[]),
  );

  const handleEdgeDelete = useCallback((edgeId: string) => {
    setEdges((edgesSnapshot) =>
      edgesSnapshot.filter((edge) => edge.id !== edgeId),
    );
  }, []);

  const edgesWithHandlers = useMemo(
    () =>
      edges.map((edge) => ({
        ...edge,
        data: { ...edge.data, onDelete: handleEdgeDelete },
      })),
    [edges, handleEdgeDelete],
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    [],
  );
  const onConnect = useCallback((params: Connection) => {
    if (!params.source || !params.target || params.source === params.target) {
      return;
    }
    setEdges((edgesSnapshot) =>
      addEdge(
        { ...params, type: "workflow", markerEnd: createEdgeMarker() },
        edgesSnapshot,
      ),
    );
  }, []);

  const hasManualTrigger = useMemo(() => {
    return nodes.some((node) => node.type === NodeType.MANUAL_TRIGGER);
  }, [nodes]);

  return (
    <div className="size-full">
      <ReactFlow
        nodes={nodes}
        edges={edgesWithHandlers}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeComponents}
        edgeTypes={edgeTypes}
        deleteKeyCode={["Backspace", "Delete"]}
        onInit={setEditorState}
        fitView
        snapToGrid
        snapGrid={[10, 10]}
        selectionOnDrag
        panOnScroll
        panOnDrag={false}
        proOptions={{
          hideAttribution: true,
        }}
      >
        <Background />
        <Controls />
        <MiniMap />
        <Panel position="top-right">
          <AddNodeButton />
        </Panel>
        <Panel position="bottom-center">
          <ExecuteWorkflowButton workflowId={workflowId} />
        </Panel>
      </ReactFlow>
    </div>
  );
};
