import React, { useState, useCallback, useEffect } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, Edge, Node, Controls, Background, BackgroundVariant, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import ECPSmoothStepNetworkEdge from './ecp-edge/ecp-smooth-network-edge';
import EcpNetworkNode from './ecp-icon-node/ecp-network-node';
import EcpRouterNode from './ecp-icon-node/ecp-router-node';

const nodeTypes: Record<string, React.ComponentType<any>> = {
  routerIconNode: EcpRouterNode,
  networkIconNode: EcpNetworkNode,
};

const edgeTypes: Record<string, React.ComponentType<any>> = {
  ecpStep: ECPSmoothStepNetworkEdge,
};

export type NetworkTopologyData = {
  network_name: string;
  port_id: string;
  network_id: string;
  fixed_ips: string[];
}

export type RouterDetails = {
  name: string;
  status: string;
  id: string;
  external_gateway_network: string
}

export type ECPTopologyProps = {  
  routerNodeDetails: RouterDetails,
  nodeDataList: NetworkTopologyData[],
  onNetworkNodeClick?: (nodeType: string, node: any) => void;
};

const EcpNetworkTopologyView: React.FC<ECPTopologyProps> = ({
  routerNodeDetails, nodeDataList, onNetworkNodeClick
}) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const defaultViewport = {
    zoom: 0.5,
    x: 550, y: 150
  }

  const onNodesChange = useCallback(
    (changes: any) => setNodes((nodesSnapshot) =>
      applyNodeChanges(changes, nodesSnapshot)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes: any) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    [],
  );
  const onConnect = useCallback(
    (params: any) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    [],
  );

      const setIconColor = (index: number) => {
        switch (index % 12) {
            case 0:
                return '#E63946';
            case 1:
                return '#FF9F1C';
            case 2:
                return '#F4D35E';
            case 3:
                return '#90BE6D';
            case 4:
                return '#43AA8B';
            case 5:
                return '#4ECDC4';
            case 6:
                return '#3A86FF';
            case 7:
                return '#8338EC';
            case 8:
                return '#FF006E';
            case 9:
                return '#FB5607';
            case 10:
                return '#6A4C93';
            case 11:
                return '#8AC926';
        }
    };

  // Calculate handle position based on angle from network node to center
  const getHandlePositionFromAngle = (angleInDegrees: number): Position => {
    // Normalize angle to 0-360
    const angle = ((angleInDegrees % 360) + 360) % 360;
    
    if (angle > 337.5 || angle <= 22.5) return Position.Right;
    if (angle > 22.5 && angle <= 67.5) return Position.Bottom;
    if (angle > 67.5 && angle <= 112.5) return Position.Bottom;
    if (angle > 112.5 && angle <= 157.5) return Position.Left;
    if (angle > 157.5 && angle <= 202.5) return Position.Left;
    if (angle > 202.5 && angle <= 247.5) return Position.Top;
    if (angle > 247.5 && angle <= 292.5) return Position.Top;
    return Position.Right;
  };

  // Map angle to router handle (8 handles at 45° intervals)
  const getRouterHandleFromAngle = (angleInDegrees: number): string => {
    const angle = ((angleInDegrees % 360) + 360) % 360;
    
    // 8 handles at 45° intervals: h0 (0°), h1 (45°), h2 (90°), h3 (135°), h4 (180°), h5 (225°), h6 (270°), h7 (315°)
    const handleIndex = Math.round(angle / 45) % 8;
    return `h${handleIndex}`;
  };

  // Determine which router handles need to be visible
  const getVisibleHandles = (nodeCount: number): Record<string, boolean> => {
    const visibleHandles: Record<string, boolean> = {
      h0: nodeCount > 0, 
      h1: nodeCount > 1, 
      h2: nodeCount > 2, 
      h3: nodeCount > 3,
      h4: nodeCount > 4, 
      h5: nodeCount > 5, 
      h6: nodeCount > 6, 
      h7: nodeCount > 7
    };
    return visibleHandles;
  };

  // Single effect: build nodes and edges with multi-circle layout strategy
  useEffect(() => {
    const centerX = 0;
    const centerY = 0;
    const baseRadius = 300; // Distance for first circle
    const radiusIncrement = 300; // Distance increase per circle
    const maxNodesPerCircle = 8;
    const nodeCount = nodeDataList.length;

    // Create router node in center
    const routerNode: Node = {
      id: 'router-node',
      type: 'routerIconNode',
      position: { x: centerX, y: centerY },
      data: {
        id: routerNodeDetails.id,
        name: routerNodeDetails.name,
        status: routerNodeDetails.status,
        external_gateway_network: routerNodeDetails.external_gateway_network,
        visibleHandles: getVisibleHandles(nodeCount)
      },
    };

    // Create network nodes in circular pattern (multiple circles if needed)
    const networkNodes: Node[] = nodeDataList.map((node: NetworkTopologyData, idx: number) => {
      // Determine which circle and position within that circle
      const circleNumber = Math.floor(idx / maxNodesPerCircle);
      const positionInCircle = idx % maxNodesPerCircle;
      
      // Calculate radius based on circle number
      const currentRadius = baseRadius + (circleNumber * radiusIncrement);
      
      // Calculate angle for this position in the circle
      const angleInDegrees = (positionInCircle * 360) / maxNodesPerCircle;
      const angleInRadians = (angleInDegrees * Math.PI) / 180;
      
      // Calculate position on circle
      const x = centerX + currentRadius * Math.cos(angleInRadians);
      const y = centerY + currentRadius * Math.sin(angleInRadians);
      
      // Calculate handle position pointing towards router (opposite direction)
      const handleAngle = (angleInDegrees + 180) % 360;
      const handlePosition = getHandlePositionFromAngle(handleAngle);

      return {
        id: 'network-node-' + idx,
        type: 'networkIconNode',
        position: { x, y },
        data: {
          id: 'network-node-' + idx,
          network_name: node.network_name,
          network_id: node.network_id,
          iconColor: setIconColor(idx),
          handlePosition: handlePosition,
        },
      };
    });

    // Create edges from network nodes to router node
    const edgesToRouter: Edge[] = nodeDataList.map((node: NetworkTopologyData, idx: number) => {
      const positionInCircle = idx % maxNodesPerCircle;
      const angleInDegrees = (positionInCircle * 360) / maxNodesPerCircle;
      const targetHandle = getRouterHandleFromAngle(angleInDegrees);

      return {
        id: `edge-network-${idx}-to-router`,
        source: `network-node-${idx}`,
        sourceHandle: "h0",
        target: 'router-node',
        targetHandle: targetHandle,
        type: 'ecpStep',
        data: {
          fixedIps: node.fixed_ips,
          networkName: node.network_name
        },
      };
    });
    setNodes([routerNode, ...networkNodes]);
    setEdges(edgesToRouter);
  }, [nodeDataList, routerNodeDetails]);

  // Toggle tooltip on node click: show details (type, status, resource) or revert to label
  const handleNodeClick = useCallback((event: any, node: any) => {
    // If it's a network node, pass network_id to parent
    if (onNetworkNodeClick) {
      onNetworkNodeClick(node.type === 'networkIconNode' ? 'network' : 'router', node);
    }
    
    setNodes((prev) => prev.map((n) => {
      if (n.id !== node.id) return n;
      const data: any = { ...(n.data || {}) };
      const label = data.label || n.id;
      const details = `${data.nodeType || ''}\n${data.rawNodeStatus || ''}\n${data.rawNodeType || ''}`;
      data.tooltip = data.tooltip === label ? details : label;
      return { ...n, data };
    }));
  }, [onNetworkNodeClick]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={handleNodeClick}
      fitView
    >
      <Controls />
      <Background variant={BackgroundVariant.Dots} />
    </ReactFlow>
  );
}

export default EcpNetworkTopologyView;