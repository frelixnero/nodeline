"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  type EdgeProps,
  getBezierPath,
  Position,
} from "@xyflow/react";
import { XIcon } from "lucide-react";

const calculateControlOffset = (distance: number, curvature: number) => {
  if (distance >= 0) {
    return 0.5 * distance;
  }
  return curvature * 25 * Math.sqrt(-distance);
};

const getControlPoint = (
  position: Position,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curvature: number,
): [number, number] => {
  switch (position) {
    case Position.Left:
      return [x1 - calculateControlOffset(x1 - x2, curvature), y1];
    case Position.Right:
      return [x1 + calculateControlOffset(x2 - x1, curvature), y1];
    case Position.Top:
      return [x1, y1 - calculateControlOffset(y1 - y2, curvature)];
    case Position.Bottom:
      return [x1, y1 + calculateControlOffset(y2 - y1, curvature)];
    default:
      return [x1, y1];
  }
};

const cubicBezierPoint = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number,
): [number, number] => {
  const u = 1 - t;
  const x =
    u ** 3 * p0[0] +
    3 * u ** 2 * t * p1[0] +
    3 * u * t ** 2 * p2[0] +
    t ** 3 * p3[0];
  const y =
    u ** 3 * p0[1] +
    3 * u ** 2 * t * p1[1] +
    3 * u * t ** 2 * p2[1] +
    t ** 3 * p3[1];
  return [x, y];
};

// How far along the curve (0..1) the remove button sits — near the target end.
const BUTTON_T = 0.85;

export function WorkflowEdge({
  id,
  data,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
  selected,
}: EdgeProps) {
  const onDelete = data?.onDelete as ((edgeId: string) => void) | undefined;

  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const sourceControl = getControlPoint(
    sourcePosition,
    sourceX,
    sourceY,
    targetX,
    targetY,
    0.25,
  );
  const targetControl = getControlPoint(
    targetPosition,
    targetX,
    targetY,
    sourceX,
    sourceY,
    0.25,
  );
  const [buttonX, buttonY] = cubicBezierPoint(
    [sourceX, sourceY],
    sourceControl,
    targetControl,
    [targetX, targetY],
    BUTTON_T,
  );

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={style}
        interactionWidth={20}
      />
      {selected && (
        <EdgeLabelRenderer>
          <button
            type="button"
            aria-label="Remove connection"
            className="nodrag nopan pointer-events-auto absolute flex size-5 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition hover:bg-destructive hover:text-destructive-foreground"
            style={{
              transform: `translate(-50%, -50%) translate(${buttonX}px, ${buttonY}px)`,
            }}
            onClick={(event) => {
              event.stopPropagation();
              onDelete?.(id);
            }}
          >
            <XIcon className="size-3" />
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
