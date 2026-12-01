import { useCallback } from "react";
import { ECPBox } from "../../layout";
import ECPTooltip from "../../tooltip/ecp-tooltip";
import EcpTopologyIcon, { nodeStatusType, nodeTypeList } from "../topology-icon/topology-icon";
import { Handle, Position } from "@xyflow/react";

export type FlowNodeData = {
    label?: string;
    nodeType?: nodeTypeList;
    nodeStatus?: nodeStatusType;
    tooltip?: string | React.ReactNode;
    visibleHandles?: Record<string, boolean>;
    nodeDetails?: any;
    rawNodeType?: string;
    rawNodeStatus?: string;
};

export default function EcpIconNode(nodedata?: any) {

    let data = nodedata?.data as FlowNodeData;

    const onClick = useCallback((evt: any) => {
        console.log(evt.target.value);
    }, []);

    const tooltipContent = (() => {
        const t = data?.tooltip;
        if (typeof t === 'string' && t.indexOf('\n') > -1) {
            return (
                <div>
                    {t.split('\n').map((line, idx) => (
                        <div key={idx}>{line}</div>
                    ))}
                </div>
            );
        }
        return t ?? "Unknown";
    })();

    return (
        <ECPTooltip title={tooltipContent} arrow
            placement="top"
            slotProps={{
                popper: {
                    modifiers: [
                        {
                            name: 'offset',
                            options: {
                                offset: [0, -10],
                            },
                        },
                    ],
                },
            }}
        >
            <ECPBox style={{ cursor: 'pointer' }}>
                <EcpTopologyIcon iconType={data?.nodeType ?? nodeTypeList.unknown} iconStatus={data.nodeStatus ?? nodeStatusType.neutral} />
                <Handle position={Position.Top} type={data?.visibleHandles?.t0IsSource ? 'source' : 'target'} id='t0'
                    style={{ visibility: data?.visibleHandles?.t0 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', left: '50%' }}
                />
                <Handle position={Position.Right} type={data?.visibleHandles?.r1IsSource ? 'source' : 'target'} id='r1'
                    style={{ visibility: data?.visibleHandles?.r1 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', top: '20px' }}
                />
                <Handle position={Position.Right} type={data?.visibleHandles?.r2IsSource ? 'source' : 'target'} id='r2'
                    style={{ visibility: data?.visibleHandles?.r2 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', top: '60px' }}
                />
                <Handle position={Position.Bottom} type={data?.visibleHandles?.b0IsSource ? 'source' : 'target'} id='b0'
                    style={{ visibility: data?.visibleHandles?.b0 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', left: '50%', bottom: '6px' }}
                />
                <Handle position={Position.Left} type={data?.visibleHandles?.l2IsSource ? 'source' : 'target'} id='l2'
                    style={{ visibility: data?.visibleHandles?.l2 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', top: '60px' }}
                />
                <Handle position={Position.Left} type={data?.visibleHandles?.l1IsSource ? 'source' : 'target'} id='l1'
                    style={{ visibility: data?.visibleHandles?.l1 ? 'visible' : 'hidden', background: '#8C8C8C', border: 'none', width: '6px', height: '7px', top: '20px' }}
                />

            </ECPBox>
        </ECPTooltip>
    );
}