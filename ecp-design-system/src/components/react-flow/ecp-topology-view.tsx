import React, { useState, useCallback, useEffect } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, Edge, Node, Controls, Panel, Background, BackgroundVariant } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import EcpIconNode from './ecp-icon-node/ecp-icon-node';
import { nodeStatusType, nodeTypeList } from './topology-icon/topology-icon';
import ECPSmoothStepEdge from './ecp-edge/ecp-smooth-step-edge';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { ArrowDropDown } from '@mui/icons-material';
import { ECPBox, ECPStack } from '../layout';
import ECPTypography from '../typography';

const nodeTypes: Record<string, React.ComponentType<any>> = {
  iconNode: EcpIconNode,
};

const edgeTypes: Record<string, React.ComponentType<any>> = {
  ecpStep: ECPSmoothStepEdge,
};

const resource_types: { [index: string]: string } = {
  // LB
  'LoadBalance': nodeTypeList.load_balancer,
  'HealthMonitor': nodeTypeList.load_balancer,
  'PoolMember': nodeTypeList.load_balancer,
  'Pool': nodeTypeList.load_balancer,
  // DB
  'DBInstance': nodeTypeList.database,
  'Database': nodeTypeList.database,
  // SERVER
  'Instance': nodeTypeList.server,
  'Server': nodeTypeList.server,
  // ALARM
  'Alarm': nodeTypeList.alert,
  'CombinationAlarm': nodeTypeList.alert,
  'CWLiteAlarm': nodeTypeList.alert,
  // VOLUME
  'Volume': nodeTypeList.volume,
  'VolumeAttachment': nodeTypeList.volume,
  // STACK
  'stack': nodeTypeList.stack,
  'AutoScalingGroup': nodeTypeList.stack,
  'InstanceGroup': nodeTypeList.stack,
  'ServerGroup': nodeTypeList.stack,
  'ResourceGroup': nodeTypeList.stack,
  // IMAGE
  'Image': nodeTypeList.image,
  // WAIT
  'WaitCondition': nodeTypeList.waiting,
  'WaitConditionHandle': nodeTypeList.waiting,
  'UpdateWaitConditionHandle': nodeTypeList.waiting,
  // FIREWALL
  'Firewall': nodeTypeList.firewall,
  'FirewallPolicy': nodeTypeList.firewall,
  'FirewallRule': nodeTypeList.firewall,
  // FLOATINGIP
  'FloatingIP': nodeTypeList.floating_IP,
  'FloatingIPAssociation': nodeTypeList.floating_IP,
  // ROUTER
  'Router': nodeTypeList.router,
  'RouterGateway': nodeTypeList.router,
  'RouterInterface': nodeTypeList.router,
  // POLICY
  'ScalingPolicy': nodeTypeList.policy,
  // CONFIG
  'CloudConfig': nodeTypeList.config,
  'MultipartMime': nodeTypeList.config,
  'SoftwareConfig': nodeTypeList.config,
  'SoftwareDeployment': nodeTypeList.config,
  'StructuredConfig': nodeTypeList.config,
  'StructuredDeployment': nodeTypeList.config,
  // NETWORK
  'Net': nodeTypeList.network,
  'Subnet': nodeTypeList.network,
  'NetworkGateway': nodeTypeList.network,
  'ProviderNet': nodeTypeList.network,
  // PORT
  'Port': nodeTypeList.port,
  // SECURITYGROUP
  'SecurityGroup': nodeTypeList.security_group,
  // VPN
  'VPNService': nodeTypeList.vpn,
  // FLAVOR
  'Flavor': nodeTypeList.flavor,
  // KEYPAIR
  'KeyPair': nodeTypeList.key
}

export type TopologyData = {
  name: string;
  nodeType: string;
  nodeStatus: string;
  targetNodes: string[];
  statusReason: string;
}

export type TopologyDetails = {
  name: string;
  status: string;
  icon: string;
  statusReason: string
}

export type ECPTopologyProps = {
  nodeDataList: TopologyData[];
  topologyDetails: TopologyDetails
};

const EcpTopologyView: React.FC<ECPTopologyProps> = ({
  nodeDataList, topologyDetails
}) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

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

  const setTopologyNodeStatus = (status: string) => {
    if ((status.toUpperCase()).indexOf('IN_PROGRESS') > -1) return nodeStatusType.neutral;
    else if ((status.toUpperCase()).indexOf('FAILED') > -1) return nodeStatusType.failed;
    else if ((status.toUpperCase()).indexOf('DELETE') > -1) return nodeStatusType.failed;
    else if ((status.toUpperCase()).indexOf('INIT') > -1) return nodeStatusType.neutral
    else return nodeStatusType.running
  };

  const setTopologyNodeType = (resourceType: string) => {
    let resourceTypeArray = resourceType.split('::');
    let lastArrayElement = resourceTypeArray[resourceTypeArray.length - 1];
    if (resourceTypeArray.length > 1 && Object.hasOwn(resource_types, lastArrayElement)) {
      return resource_types[lastArrayElement];
    } else {
      return nodeTypeList.unknown;
    }
  };

  // Define the handle ids present on our EcpIconNode
  const ALL_HANDLES = ['t0', 'r1', 'r2', 'b0', 'l2', 'l1'];

  const computeVisibleHandlesForNode = (nodeId: string, edgeList: Edge[] = edges) => {
    // Initialize map for handles and their IsSource flag
    const map: Record<string, boolean> = {} as Record<string, boolean>;
    ALL_HANDLES.forEach((h) => {
      map[h] = false;
      map[h + 'IsSource'] = false;
    });

    edgeList.forEach((e: any) => {
      if (e.source === nodeId) {
        const hid = e.sourceHandle;
        if (typeof hid === 'string' && ALL_HANDLES.includes(hid)) {
          map[hid] = true;
          map[hid + 'IsSource'] = true;
        }
      }
      if (e.target === nodeId) {
        const hid = e.targetHandle;
        if (typeof hid === 'string' && ALL_HANDLES.includes(hid)) {
          map[hid] = true;
          map[hid + 'IsSource'] = false;
        }
      }
    });
    return map;
  };

  /* -------------------------
     Radial Layout Utilities
     ------------------------- */

  // Simple node shape expected by layout
  type SimpleNode = { id: string; parentId?: string };

  // Small geometric helpers
  const deg2rad = (d: number) => (d * Math.PI) / 180;
  const rad2deg = (r: number) => (r * 180) / Math.PI;
  const normalizeAngleDeg = (angle: number) => {
    // Normalize to (-180, 180]
    let a = ((angle + 180) % 360 + 360) % 360 - 180;
    return a;
  };
  const angleDiff = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const polarToCartesian = (cx: number, cy: number, r: number, thetaRad: number) => ({ x: cx + r * Math.cos(thetaRad), y: cy + r * Math.sin(thetaRad) });

  // Handle angles mapping (deg) — must match the node's 6 handles
  const HANDLE_ANGLES: Record<string, number> = {
    t0: -90,
    r1: -30,
    r2: 30,
    b0: 90,
    l2: 150,
    l1: -150,
  };

  /**
   * Return the handle id (t0, r1, r2, b0, l2, l1) closest to a given angle (deg)
   * Angle expected in degrees (standard atan2 output: -180..180)
   */
  const getHandleForAngle = (angleDeg: number) => {
    const norm = normalizeAngleDeg(angleDeg);
    let best: string | null = null;
    let bestDiff = 360;
    for (const [hid, hdeg] of Object.entries(HANDLE_ANGLES)) {
      const d = Math.abs(normalizeAngleDeg(norm - hdeg));
      if (d < bestDiff) {
        bestDiff = d;
        best = hid;
      }
    }
    return best || 't0';
  };

  /**
   * Build a deterministic children map from two sources:
   * - explicit parentId on nodes
   * - inferred from edges (edge.source -> edge.target)
   */
  const buildChildrenMap = (nodes: SimpleNode[], edges: Edge[]) => {
    const children = new Map<string, string[]>();
    nodes.forEach((n) => children.set(n.id, []));

    // add explicit parentId mappings first (deterministic)
    nodes.forEach((n) => {
      if (n.parentId && children.has(n.parentId)) {
        children.get(n.parentId)!.push(n.id);
      }
    });

    // infer remaining children from edges if not already added
    edges.forEach((e) => {
      if (children.has(e.source) && children.has(e.target)) {
        // if target already has an explicit parent, do not override
        const targetNode = nodes.find((x) => x.id === e.target);
        if (targetNode && targetNode.parentId) return;
        if (!children.get(e.source)!.includes(e.target)) {
          children.get(e.source)!.push(e.target);
        }
      }
    });

    // sort to ensure deterministic sibling order
    for (const [k, arr] of children.entries()) arr.sort();
    return children;
  };

  /**
   * Detect roots (nodes with no parent). If none found (fully cyclic), fall back to all nodes as roots
   */
  const findRoots = (nodes: SimpleNode[], edges: Edge[]) => {
    const hasParent = new Set<string>();
    nodes.forEach((n) => {
      if (n.parentId) hasParent.add(n.id);
    });
    edges.forEach((e) => hasParent.add(e.target));

    const roots = nodes.filter((n) => !hasParent.has(n.id)).map((n) => n.id);
    if (roots.length > 0) return roots.sort();
    // fallback when cycles cover everything: all nodes as roots (deterministic)
    return nodes.map((n) => n.id).sort();
  };

  /**
   * Main pure radial layout function
   * - nodes: array of {id,parentId?}
   * - edges: Edge[] (source/target IDs expected)
   * Returns: { nodes: {id, position}, edges: updated with sourceHandle,targetHandle }
   */
  const getRadialLayout = (
    nodesInput: SimpleNode[],
    edgesInput: Edge[],
    opts?: { centerX?: number; centerY?: number; rootCircleRadius?: number; radiusStep?: number }
  ) => {
    const cx = opts?.centerX ?? 0;
    const cy = opts?.centerY ?? 0;
    const ROOT_CIRCLE_RADIUS = opts?.rootCircleRadius ?? 80; // small inner circle radius for roots
    const RADIUS_STEP = opts?.radiusStep ?? 120; // distance per depth

    if (!nodesInput || nodesInput.length === 0) return { nodes: [] as any, edges: [] as Edge[] };

    const nodeIds = new Set(nodesInput.map((n) => n.id));
    const childrenMap = buildChildrenMap(nodesInput, edgesInput);
    const roots = findRoots(nodesInput, edgesInput);
    const totalRoots = roots.length;

    // Prepare layout containers
    const positions = new Map<string, { x: number; y: number }>();
    const visited = new Set<string>();

    // Each root gets a sector of 2π/totalRoots centered on its rootAngle
    const sectorPerRoot = (2 * Math.PI) / Math.max(1, totalRoots);

    // Place each root on the inner circle evenly
    roots.forEach((rid, idx) => {
      const rootAngle = -Math.PI / 2 + idx * sectorPerRoot; // start at -90deg (top) and go clockwise
      const rootPos = polarToCartesian(cx, cy, ROOT_CIRCLE_RADIUS, rootAngle);
      positions.set(rid, rootPos);

      // BFS stack for subtree (iterative, cycle-safe)
      const queue: Array<{
        id: string;
        depth: number;
        sectorStart: number; // radians
        sectorEnd: number; // radians
      }> = [];

      // root owns sector [rootAngle - half, rootAngle + half]
      const half = sectorPerRoot / 2;
      queue.push({ id: rid, depth: 0, sectorStart: rootAngle - half, sectorEnd: rootAngle + half });
      visited.add(rid);

      while (queue.length > 0) {
        const { id, depth, sectorStart, sectorEnd } = queue.shift()!;
        const children = (childrenMap.get(id) || []).filter((c) => nodeIds.has(c));
        const span = sectorEnd - sectorStart;
        const m = children.length;
        if (m === 0) continue;

        // place children evenly within this parent's sector
        for (let i = 0; i < m; i++) {
          const child = children[i];
          if (visited.has(child)) continue; // guard cycles and multiple parents

          // child's sub-sector
          const childSectorStart = sectorStart + (i * span) / m;
          const childSectorEnd = sectorStart + ((i + 1) * span) / m;
          const childAngle = (childSectorStart + childSectorEnd) / 2; // center of sub-sector
          const childRadius = ROOT_CIRCLE_RADIUS + (depth + 1) * RADIUS_STEP;

          const pos = polarToCartesian(cx, cy, childRadius, childAngle);
          positions.set(child, pos);
          visited.add(child);

          // push child to process its own children
          queue.push({ id: child, depth: depth + 1, sectorStart: childSectorStart, sectorEnd: childSectorEnd });
        }
      }
    });

    // For any nodes not visited (isolated cycles etc.), fallback to ring placement
    const unplaced = nodesInput.filter((n) => !positions.has(n.id));
    if (unplaced.length > 0) {
      const ringRadius = ROOT_CIRCLE_RADIUS + RADIUS_STEP * 1;
      unplaced.forEach((n, i) => {
        const angle = -Math.PI / 2 + (i * (2 * Math.PI)) / unplaced.length;
        positions.set(n.id, polarToCartesian(cx, cy, ringRadius, angle));
      });
    }

    // Construct final nodes array
    const layoutNodes = nodesInput.map((n) => ({ id: n.id, position: positions.get(n.id)! }));

    // Update edges with handles computed from geometry
    const layoutEdges = edgesInput.map((e) => {
      const sPos = positions.get(e.source as string);
      const tPos = positions.get(e.target as string);
      if (!sPos || !tPos) return { ...e };

      const angleST = rad2deg(Math.atan2(tPos.y - sPos.y, tPos.x - sPos.x));
      const angleTS = rad2deg(Math.atan2(sPos.y - tPos.y, sPos.x - tPos.x));

      return { ...e, sourceHandle: getHandleForAngle(angleST), targetHandle: getHandleForAngle(angleTS) };
    });

    return { nodes: layoutNodes, edges: layoutEdges };
  };


  // Single effect: build raw edges, compute layout (positions & handles), set state
  useEffect(() => {
    // Build raw edges from nodeDataList (no handles yet)
    const rawEdges: Edge[] = [];
    nodeDataList.forEach((node: any) => {
      if (node?.targetNodes?.length > 0) {
        node.targetNodes.forEach((trNode: any) => {
          rawEdges.push({ id: `${node.name}-${trNode}`, source: node.name, target: trNode, type: 'ecpStep', animated: true, data: { label: `${node.name}→${trNode}` } } as Edge);
        });
      }
    });

    // Convert nodeDataList into the minimal node shape expected by the layout
    const simpleNodes: SimpleNode[] = nodeDataList.map((n: any) => ({ id: n.name, parentId: (n as any).parentId }));

    // Compute layout (pure function)
    const { nodes: laidOutNodes, edges: laidOutEdges } = getRadialLayout(simpleNodes, rawEdges, { centerX: 0, centerY: 0, rootCircleRadius: 80, radiusStep: 120 });

    // Build React Flow nodes using layout positions and include metadata
    const nodesWithHandles = laidOutNodes.map((ln: { id: string; position: { x: number; y: number } }) => {
      const orig: any = nodeDataList.find((n: any) => n.name === ln.id) || {};
      const nodeTypeStr = (orig.nodeType as string) || '';
      const nodeStatusStr = (orig.nodeStatus as string) || '';

      return {
        id: ln.id,
        type: 'iconNode',
        position: ln.position,
        data: {
          label: ln.id,
          // display-friendly node type/status
          nodeType: setTopologyNodeType(nodeTypeStr),
          nodeStatus: setTopologyNodeStatus(nodeStatusStr),
          // persist raw values for tooltip details
          rawNodeType: nodeTypeStr,
          rawNodeStatus: nodeStatusStr,
          // initial tooltip is node label (shown on hover)
          tooltip: ln.id,
          visibleHandles: computeVisibleHandlesForNode(ln.id, laidOutEdges),
        },
      };
    });

    setNodes(nodesWithHandles);
    setEdges(laidOutEdges);
  }, [nodeDataList]);

  // Toggle tooltip on node click: show details (type, status, resource) or revert to label
  const handleNodeClick = useCallback((event: any, node: any) => {
    setNodes((prev) => prev.map((n) => {
      if (n.id !== node.id) return n;
      const data: any = { ...(n.data || {}) };
      const label = data.label || n.id;
      const details = `${data.nodeType || ''}\n${data.rawNodeStatus || ''}\n${data.rawNodeType || ''}`;
      data.tooltip = data.tooltip === label ? details : label;
      return { ...n, data };
    }));
  }, []);

  const setTopologyIconStatus = (status: string) => {
    switch (status) {
      case nodeStatusType.running:
        return '#069B53';
      case nodeStatusType.failed:
        return '#D81C35';
      default:
        return '#8C8C8C';
    }
  };

  const topologyIcon = (status: string) => {
    let topologyStatus = setTopologyNodeStatus(status);
    return (
      <svg width="24" height="24" viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M26.7275 0.329906C27.6072 -0.109969 28.6428 -0.109969 29.5225 0.329906L54.5225 12.8299C55.5813 13.3592 56.25 14.4413 56.25 15.625C56.25 16.8087 55.5813 17.8908 54.5225 18.4201L48.0228 21.67L54.6572 25.4019C55.665 25.9688 56.2772 27.0456 56.2491 28.2016C56.2209 29.3575 55.5569 30.4034 54.5225 30.9206L48.0231 34.1703L54.6572 37.9019C55.665 38.4688 56.2772 39.5456 56.2491 40.7016C56.2209 41.8575 55.5569 42.9034 54.5225 43.4206L29.5225 55.9206C28.6428 56.3606 27.6072 56.3606 26.7275 55.9206L1.72747 43.4206C0.69325 42.9034 0.0290935 41.8575 0.000937283 40.7016C-0.0272502 39.5456 0.585157 38.4688 1.59294 37.9019L8.22681 34.1703L1.72747 30.9206C0.69325 30.4034 0.0290935 29.3575 0.000937283 28.2016C-0.0272502 27.0456 0.585157 25.9688 1.59294 25.4019L8.22734 21.67L1.72747 18.4201C0.66875 17.8908 0 16.8087 0 15.625C0 14.4413 0.66875 13.3592 1.72747 12.8299L26.7275 0.329906ZM14.9759 37.545L9.78791 40.4631L28.125 49.6316L46.4622 40.4631L41.2741 37.545L29.5225 43.4206C28.6428 43.8606 27.6072 43.8606 26.7275 43.4206L14.9759 37.545ZM29.5225 30.92L41.2734 25.0447L46.4622 27.9631L28.125 37.1316L9.78791 27.9631L14.9764 25.0447L26.7275 30.92C27.6072 31.36 28.6428 31.36 29.5225 30.92Z" fill={setTopologyIconStatus(topologyStatus)} />
      </svg>
    );
  }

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
      <Panel position="top-left">
        <Accordion sx={{maxWidth:'250px', background: '#D9D9D9', borderRadius: '4px'}}>
          <AccordionSummary
            expandIcon={<ArrowDropDown />}
            aria-controls="panel2-content"
            id="panel2-header"
          >
            <ECPStack direction='row' sx={{height:'24px'}}>
              <ECPBox sx={{ width:'40px', height:'24px'}}>{topologyIcon(topologyDetails.status)}</ECPBox>
              <ECPBox>
                <ECPTypography sx={{height:'24px', alignContent: 'center', fontSize:'16px', fontWeight: 400, case:'titleCase', lineHeight:'100%', letterSpacing:'0.15%'}}>{topologyDetails.status}</ECPTypography>                
              </ECPBox>
            </ECPStack>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              {topologyDetails.statusReason}
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Panel>
      <Controls />
      <Background variant={BackgroundVariant.Dots} />
    </ReactFlow>
  );
}

export default EcpTopologyView;