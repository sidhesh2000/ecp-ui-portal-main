import { BaseEdge, getSmoothStepPath, Position } from '@xyflow/react';
import React from 'react';

export type ECPSmoothStepEdgeProps = {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  data?: any;
};

export default function ECPSmoothStepEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition }: ECPSmoothStepEdgeProps) {

  const stroke = '#003560';
  const strokeWidth = '1px';
  const dash = '2 2';
  const radius = '4px'

  const [path, labelX, labelY, offsetX, offsetY] = getSmoothStepPath({
    sourceX: sourceX,
    sourceY: sourceY,
    sourcePosition: sourcePosition,
    targetX: targetX,
    targetY: targetY,
    targetPosition: targetPosition,
    borderRadius : 4
  });

  return (
    // <BaseEdge id={id} path={path} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    <g className="ecp-step-edge">
      <path
        id={id}
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
        strokeLinecap="round"
      />
    </g>
  );
}
