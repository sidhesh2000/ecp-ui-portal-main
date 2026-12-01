import ECPTooltip from "../../tooltip/ecp-tooltip";
import { Handle, Position } from "@xyflow/react";

export type HandleData = {
    id?: string;
    position?: Position;
    isSource?: boolean;
    tooltip?: string | React.ReactNode;
    isVisible?: boolean;
};

// Calculate handle position on circle circumference at 45° intervals
// Circle SVG is 160x160, so center is at 80,80 and radius is ~70
const getHandleStyle = (handleIndex: number) => {
    const radius = 60; // Circle radius in SVG
    const centerX = 80; // Circle center X
    const centerY = 79; // Circle center Y (adjusted for SVG viewBox)

    // Calculate angle for each handle (8 handles at 45° intervals)
    // h0=0°, h1=45°, h2=90°, h3=135°, h4=180°, h5=225°, h6=270°, h7=315°
    const angleInDegrees = handleIndex * 45;
    const angleInRadians = (angleInDegrees * Math.PI) / 180;

    // Calculate position on circle
    const x = centerX + radius * Math.cos(angleInRadians);
    const y = centerY + radius * Math.sin(angleInRadians);

    return {
        position: 'absolute' as const,
        left: `${x}px`,
        top: `${y}px`,
    };
};

export default function EcpRouterNode(nodedata?: any) {

    let data = nodedata?.data as any;

    return (
            <ECPTooltip title={data.name} arrow placement="top">
                <>
                    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <g filter="url(#filter0_ddd_7368_166781)">
                            <circle cx="80" cy="79" r="70" fill="#F5F5F5" />
                            <circle cx="80" cy="79" r="69.5" stroke="#8338EC" />
                        </g>
                        <path d="M80.5 62.3333C87.2196 62.3333 92.6667 67.7806 92.6667 74.5C92.6667 80.1693 88.7891 84.9329 83.5417 86.2834V94.7778H104.833C111.553 94.7778 117 100.225 117 106.944C117 113.664 111.553 119.111 104.833 119.111H56.1667C49.4472 119.111 44 113.664 44 106.944C44 100.225 49.4472 94.7778 56.1667 94.7778H77.4583V86.2834C72.2108 84.9329 68.3333 80.1693 68.3333 74.5C68.3333 67.7806 73.7803 62.3333 80.5 62.3333ZM80.5 38C100.659 38 117 54.3416 117 74.5V75.5139C117 77.1937 115.638 78.5556 113.958 78.5556C112.279 78.5556 110.917 77.1937 110.917 75.5139V74.5C110.917 57.7013 97.2985 44.0833 80.5 44.0833C63.7013 44.0833 50.0833 57.7013 50.0833 74.5V75.5139C50.0833 77.1937 48.7215 78.5556 47.0417 78.5556C45.3618 78.5556 44 77.1937 44 75.5139V74.5C44 54.3416 60.3416 38 80.5 38ZM80.5 50.1667C93.9389 50.1667 104.833 61.0611 104.833 74.5V75.5139C104.833 77.1937 103.471 78.5556 101.792 78.5556C100.112 78.5556 98.75 77.1937 98.75 75.5139V74.5C98.75 64.4208 90.5793 56.25 80.5 56.25C70.4208 56.25 62.25 64.4208 62.25 74.5V75.5139C62.25 77.1937 60.8882 78.5556 59.2083 78.5556C57.5285 78.5556 56.1667 77.1937 56.1667 75.5139V74.5C56.1667 61.0611 67.0611 50.1667 80.5 50.1667Z" fill="#8338EC" />
                        <defs>
                            <filter id="filter0_ddd_7368_166781" x="0" y="0" width="160" height="160" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                <feMorphology radius="1" operator="erode" in="SourceAlpha" result="effect1_dropShadow_7368_166781" />
                                <feOffset dy="2" />
                                <feGaussianBlur stdDeviation="2" />
                                <feComposite in2="hardAlpha" operator="out" />
                                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2 0" />
                                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_7368_166781" />
                                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                <feOffset dy="4" />
                                <feGaussianBlur stdDeviation="2.5" />
                                <feComposite in2="hardAlpha" operator="out" />
                                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.14 0" />
                                <feBlend mode="normal" in2="effect1_dropShadow_7368_166781" result="effect2_dropShadow_7368_166781" />
                                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                <feOffset dy="1" />
                                <feGaussianBlur stdDeviation="5" />
                                <feComposite in2="hardAlpha" operator="out" />
                                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
                                <feBlend mode="normal" in2="effect2_dropShadow_7368_166781" result="effect3_dropShadow_7368_166781" />
                                <feBlend mode="normal" in="SourceGraphic" in2="effect3_dropShadow_7368_166781" result="shape" />
                            </filter>
                        </defs>
                    </svg>
                    <Handle position={Position.Right} type={'target'} id='h0'
                        style={{ ...getHandleStyle(0), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Right} type={'target'} id='h1'
                        style={{ ...getHandleStyle(1), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Bottom} type={'target'} id='h2'
                        style={{ ...getHandleStyle(2), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Left} type={'target'} id='h3'
                        style={{ ...getHandleStyle(3), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Left} type={'target'} id='h4'
                        style={{ ...getHandleStyle(4), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Left} type={'target'} id='h5'
                        style={{ ...getHandleStyle(5), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Top} type={'target'} id='h6'
                        style={{ ...getHandleStyle(6), visibility: 'hidden' }}
                    />
                    <Handle position={Position.Right} type={'target'} id='h7'
                        style={{ ...getHandleStyle(7), visibility: 'hidden' }}
                    />
                </>
            </ECPTooltip>
    );
}