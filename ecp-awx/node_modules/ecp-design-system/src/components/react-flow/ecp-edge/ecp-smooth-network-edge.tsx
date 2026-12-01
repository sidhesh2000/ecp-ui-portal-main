import { BaseEdge, getSmoothStepPath, Position } from '@xyflow/react';
import React from 'react';

export type ECPSmoothStepNetworkEdgeProps = {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  data?: any;
};

export default function ECPSmoothStepNetworkEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: ECPSmoothStepNetworkEdgeProps) {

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
    borderRadius: 4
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
      {/* SVG icon in the middle of the edge */}
      <g transform={`translate(${labelX - 12}, ${labelY - 12})`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="12" fill="#003560" />
          <g transform="translate(4, 5.5) scale(1)">
            <path d="M2.02187 9.27128L2.67447 10.4324L4.45744 10.9231L6.15302 9.91759L6.7182 9.58239L7.84856 8.91204L8.17485 9.49259L7.69713 11.324L4.87118 13L1.30525 12.0185L0 9.69628L0.955474 6.03332L3.78142 4.35737L5.56439 4.84812L5.89071 5.42867L4.76035 6.09907L4.19517 6.43423L2.49958 7.43978L2.02187 9.27128ZM8.30287 1.67595L11.1288 0L14.6947 0.981504L16 3.30372L15.0445 6.96668L12.2186 8.64259L10.4356 8.15184L10.1093 7.57129L11.2397 6.90093L11.8048 6.56573L13.5004 5.56018L13.9781 3.72872L13.3255 2.56761L11.5425 2.07686L9.84698 3.08241L9.2818 3.41761L8.15144 4.08796L7.82511 3.50741L8.30287 1.67595ZM6.31031 8.8567L5.41881 8.61134L4.92934 7.74051L5.16824 6.82476L9.68969 4.1433L10.5812 4.38866L11.0707 5.25949L10.8318 6.17524L6.31031 8.8567Z" fill="white" />
          </g>
        </svg>
      </g>
    </g>
  );
}
