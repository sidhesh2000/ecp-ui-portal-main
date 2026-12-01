import React from 'react';

export type ECPStepEdgeProps = {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition?: string;
  targetPosition?: string;
  style?: any;
  markerEnd?: string;
  data?: any;
};

export default function ECPStepEdge({ id, sourceX, sourceY, targetX, targetY, style = {}, markerEnd }: ECPStepEdgeProps) {
  // Stroke and width fallback
  const stroke = style?.stroke ?? style?.strokeColor ?? '#003560';
  const strokeWidth = style?.strokeWidth ?? 2;
  const dash = '2 2';

  // Basic orthogonal "step" path: horizontal -> vertical -> horizontal
  const midX = sourceX + (targetX - sourceX) / 2;
  const path = `M ${sourceX},${sourceY} H ${midX} V ${targetY} H ${targetX}`;

  return (
    <g className="ecp-step-edge">
      <path
        id={id}
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
        strokeLinecap="round"
        markerEnd={markerEnd}
      />
    </g>
  );
}
