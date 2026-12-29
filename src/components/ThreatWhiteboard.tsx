import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertOctagon,
  ArrowDownUp,
  Bot,
  CheckCircle2,
  Database,
  Flame,
  LayoutGrid,
  Maximize2,
  Minimize2,
  PlugZap,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { WhiteboardEdgeData, WhiteboardNodeData, WhiteboardZone } from '../types';

interface ThreatWhiteboardProps {
  nodesData: WhiteboardNodeData[];
  edgesData: WhiteboardEdgeData[];
}

type LayoutDirection = 'serpentine' | 'vertical';

interface CustomCardPayload extends Record<string, unknown> {
  item: WhiteboardNodeData;
  isHardenedMode: boolean;
  isSelected: boolean;
  zoneBadge: string;
}

const ZONE_LABELS: Record<WhiteboardZone, string> = {
  actor: '01 • Initiator',
  'ai-runtime': '02 • AI Runtime',
  bridge: '03 • Trust Bridge',
  'target-data': '04 • Target Data',
};

const ArchitectureCardNode: React.FC<NodeProps<Node<CustomCardPayload>>> = ({ data }) => {
  const { item, isHardenedMode, isSelected, zoneBadge } = data;
  const isThreatNote = item.kind === 'threat-note';

  const Icon =
    item.kind === 'actor'
      ? Users
      : item.kind === 'ai-agent'
      ? Bot
      : item.kind === 'mcp-bridge'
      ? PlugZap
      : item.kind === 'threat-note'
      ? AlertOctagon
      : Database;

  const isRiskyNode = item.riskLevel === 'critical' || item.riskLevel === 'high';
  const showCriticalPulse = !isHardenedMode && isRiskyNode;

  const handleCls = `!h-2.5 !w-2.5 !border-2 !border-white ${
    isHardenedMode ? '!bg-emerald-600' : isRiskyNode || isThreatNote ? '!bg-rose-500' : '!bg-slate-600'
  }`;

  const allHandles = (
    <>
      <Handle id="top-tgt" type="target" position={Position.Top} className={handleCls} />
      <Handle id="top-src" type="source" position={Position.Top} className={handleCls} />
      <Handle id="right-tgt" type="target" position={Position.Right} className={handleCls} />
      <Handle id="right-src" type="source" position={Position.Right} className={handleCls} />
      <Handle id="bottom-tgt" type="target" position={Position.Bottom} className={handleCls} />
      <Handle id="bottom-src" type="source" position={Position.Bottom} className={handleCls} />
      <Handle id="left-tgt" type="target" position={Position.Left} className={handleCls} />
      <Handle id="left-src" type="source" position={Position.Left} className={handleCls} />
    </>
  );

  if (isThreatNote) {
    return (
      <div
        className={`relative w-[300px] rounded-2xl border-2 p-4 transition-all ${
          isHardenedMode
            ? 'border-emerald-300 bg-emerald-50/95 text-emerald-950 shadow-sm'
            : 'border-amber-300 bg-[#FFFBEB] text-slate-900 shadow-md'
        } ${isSelected ? 'ring-2 ring-slate-900' : ''}`}
      >
        {allHandles}

        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
              isHardenedMode ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            {isHardenedMode ? (
              <>
                <ShieldCheck className="h-3 w-3" /> Threat Neutralized
              </>
            ) : (
              <>
                <Flame className="h-3 w-3" /> Primary Blast Vector
              </>
            )}
          </span>
        </div>

        <div
          className={`mt-2.5 font-display text-sm font-bold leading-snug ${
            isHardenedMode ? 'text-emerald-900/65 line-through' : 'text-slate-900'
          }`}
        >
          {item.label}
        </div>

        <p
          className={`mt-1.5 text-xs leading-relaxed ${
            isHardenedMode ? 'font-medium text-emerald-900' : 'text-slate-700'
          }`}
        >
          {isHardenedMode ? `✓ ${item.hardenedControl}` : item.securityNote}
        </p>
      </div>
    );
  }

  const borderStyle = isHardenedMode
    ? 'border-emerald-300 bg-white'
    : item.riskLevel === 'critical'
    ? 'border-rose-400 bg-white'
    : item.riskLevel === 'high'
    ? 'border-amber-400 bg-white'
    : 'border-slate-200 bg-white';

  const badgeStyle = isHardenedMode
    ? 'bg-emerald-100 text-emerald-800'
    : item.riskLevel === 'critical'
    ? 'bg-rose-100 text-rose-800'
    : item.riskLevel === 'high'
    ? 'bg-amber-100 text-amber-900'
    : 'bg-slate-100 text-slate-600';

  return (
    <div
      className={`relative w-[300px] rounded-2xl border-2 p-4 shadow-sm transition-all ${borderStyle} ${
        isSelected ? 'ring-4 ring-slate-900/10 -translate-y-0.5 shadow-md' : 'hover:-translate-y-0.5'
      }`}
    >
      {showCriticalPulse && (
        <span className="pointer-events-none absolute -inset-2 -z-10 rounded-[22px] border border-rose-400/50 bg-rose-500/5 animate-pulse" />
      )}

      {allHandles}

      {/* Zone Eyebrow + Protocol/Hardened Pill */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {zoneBadge}
        </span>
        <span className={`truncate rounded-full px-2.5 py-0.5 font-mono text-[9.5px] font-bold ${badgeStyle}`}>
          {isHardenedMode ? '+ CONTROL ADDED' : item.protocolOrBadge}
        </span>
      </div>

      {/* Main Icon + Title */}
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isHardenedMode
              ? 'bg-emerald-600 text-white'
              : item.riskLevel === 'critical'
              ? 'bg-rose-600 text-white'
              : item.riskLevel === 'high'
              ? 'bg-amber-500 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          {isHardenedMode ? <ShieldCheck className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
        </div>
        <div className="min-w-0">
          <div className="font-display text-sm font-bold leading-snug text-slate-900">
            {item.label}
          </div>
          <div className="truncate text-xs text-slate-500">{item.subtitle}</div>
        </div>
      </div>

      {/* Visible Risk vs Hardened Control Diff Box */}
      {isHardenedMode ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2.5 text-xs font-medium leading-snug text-emerald-950">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>{item.hardenedControl}</span>
        </div>
      ) : (
        <div
          className={`mt-3 rounded-xl px-3 py-2.5 text-xs leading-snug ${
            isRiskyNode
              ? 'border border-rose-200/80 bg-rose-50/80 font-medium text-rose-950'
              : 'bg-slate-50 text-slate-600'
          }`}
        >
          <span>{item.securityNote}</span>
        </div>
      )}
    </div>
  );
};

const NODE_TYPES = {
  archCard: ArchitectureCardNode,
};

function computeNodePositions(
  nodesData: WhiteboardNodeData[],
  layout: LayoutDirection
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();

  // Serpentine 2D (Horizontal + Vertical) positions:
  // Row 1 (Left -> Right): actor (x=60, y=80)  --->  ai-runtime (x=620, y=80)
  // Row 2 (Right -> Left): target-data (x=60, y=410) <--- bridge (x=620, y=410)
  // Row 3 (Branch below bridge): threat-note (x=620, y=730)
  const serpentineBase: Record<WhiteboardZone, { x: number; y: number }> = {
    actor: { x: 60, y: 80 },
    'ai-runtime': { x: 620, y: 80 },
    bridge: { x: 620, y: 410 },
    'target-data': { x: 60, y: 410 },
  };

  // Vertical Stack positions (Top -> Bottom with threat-note branching cleanly to the right):
  const verticalBase: Record<WhiteboardZone, { x: number; y: number }> = {
    actor: { x: 120, y: 70 },
    'ai-runtime': { x: 120, y: 360 },
    bridge: { x: 120, y: 650 },
    'target-data': { x: 120, y: 940 },
  };

  const zoneCounts: Record<WhiteboardZone, number> = {
    actor: 0,
    'ai-runtime': 0,
    bridge: 0,
    'target-data': 0,
  };

  let threatCount = 0;

  for (const item of nodesData) {
    const zone: WhiteboardZone = ZONE_LABELS[item.zone] ? item.zone : 'bridge';

    if (item.kind === 'threat-note') {
      if (layout === 'serpentine') {
        positions.set(item.id, { x: 620 - threatCount * 340, y: 730 });
      } else {
        positions.set(item.id, { x: 640, y: 650 + threatCount * 240 });
      }
      threatCount += 1;
      continue;
    }

    const idx = zoneCounts[zone];
    zoneCounts[zone] += 1;

    if (layout === 'serpentine') {
      const base = serpentineBase[zone];
      positions.set(item.id, { x: base.x, y: base.y + idx * 240 });
    } else {
      const base = verticalBase[zone];
      positions.set(item.id, { x: base.x + idx * 360, y: base.y });
    }
  }

  return positions;
}

function chooseClosestHandles(
  src: { x: number; y: number },
  tgt: { x: number; y: number }
): { sourceHandle: string; targetHandle: string } {
  const dx = tgt.x - src.x;
  const dy = tgt.y - src.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: 'right-src', targetHandle: 'left-tgt' }
      : { sourceHandle: 'left-src', targetHandle: 'right-tgt' };
  }

  return dy >= 0
    ? { sourceHandle: 'bottom-src', targetHandle: 'top-tgt' }
    : { sourceHandle: 'top-src', targetHandle: 'bottom-tgt' };
}

export const ThreatWhiteboard: React.FC<ThreatWhiteboardProps> = ({ nodesData, edgesData }) => {
  const [isHardenedMode, setIsHardenedMode] = useState(false);
  const [layout, setLayout] = useState<LayoutDirection>('serpentine');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const buildGraph = useCallback(
    (
      hardened: boolean,
      dir: LayoutDirection,
      activeId: string | null
    ): { nodes: Node[]; edges: Edge[] } => {
      const posMap = computeNodePositions(nodesData, dir);

      const cardNodes: Node<CustomCardPayload>[] = nodesData.map((item) => {
        const zone: WhiteboardZone = ZONE_LABELS[item.zone] ? item.zone : 'bridge';
        const pos = posMap.get(item.id) || { x: 100, y: 100 };

        return {
          id: item.id,
          type: 'archCard',
          position: pos,
          data: {
            item,
            isHardenedMode: hardened,
            isSelected: item.id === activeId,
            zoneBadge: ZONE_LABELS[zone],
          },
        };
      });

      const builtEdges: Edge[] = edgesData.map((e) => {
        const srcPos = posMap.get(e.source) || { x: 0, y: 0 };
        const tgtPos = posMap.get(e.target) || { x: 100, y: 0 };
        const { sourceHandle, targetHandle } = chooseClosestHandles(srcPos, tgtPos);

        const isAttack = e.isAttackVector && !hardened;
        const strokeColor = hardened
          ? '#059669'
          : e.isAttackVector
          ? '#E11D48'
          : '#64748B';

        const displayLabel = hardened && e.hardenedLabel ? `✓ ${e.hardenedLabel}` : e.label;

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle,
          targetHandle,
          type: 'smoothstep',
          zIndex: 15,
          label: displayLabel,
          animated: isAttack,
          className: isAttack ? 'animated-threat-edge' : '',
          labelStyle: {
            fill: hardened ? '#065F46' : isAttack ? '#9F1239' : '#334155',
            fontWeight: 700,
            fontSize: 10.5,
            fontFamily: 'JetBrains Mono, monospace',
          },
          labelBgStyle: {
            fill: hardened ? '#ECFDF5' : isAttack ? '#FFF1F2' : '#FFFFFF',
            stroke: hardened ? '#6EE7B7' : isAttack ? '#FDA4AF' : '#CBD5E1',
            strokeWidth: 1,
          },
          labelBgPadding: [10, 5] as [number, number],
          labelBgBorderRadius: 99,
          style: {
            stroke: strokeColor,
            strokeWidth: isAttack ? 2.5 : 2,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
            width: 18,
            height: 18,
          },
        };
      });

      return { nodes: cardNodes, edges: builtEdges };
    },
    [nodesData, edgesData]
  );

  const initialGraph = useMemo(
    () => buildGraph(isHardenedMode, layout, selectedNodeId),
    [buildGraph, isHardenedMode, layout, selectedNodeId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialGraph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialGraph.edges);

  // When layout or nodesData changes, apply fresh positions cleanly; when only hardened/selection changes, preserve dragged positions
  useEffect(() => {
    const fresh = buildGraph(isHardenedMode, layout, selectedNodeId);
    setNodes(fresh.nodes);
    setEdges(fresh.edges);
  }, [layout, nodesData, edgesData, buildGraph, setNodes, setEdges]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const fresh = buildGraph(isHardenedMode, layout, selectedNodeId);
    setNodes((prev) => {
      const prevPos = new Map(prev.map((n) => [n.id, n.position]));
      return fresh.nodes.map((n) =>
        prevPos.has(n.id) ? { ...n, position: prevPos.get(n.id)! } : n
      );
    });
    setEdges(fresh.edges);
  }, [isHardenedMode, selectedNodeId, buildGraph, layout, setNodes, setEdges]);

  const handleResetPositions = () => {
    const fresh = buildGraph(isHardenedMode, layout, selectedNodeId);
    setNodes(fresh.nodes);
    setEdges(fresh.edges);
  };

  const selectedItem = nodesData.find((n) => n.id === selectedNodeId) || null;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card ${
        isExpanded ? 'fixed inset-4 z-50 flex flex-col' : ''
      }`}
    >
      {/* Floating FigJam-Style Pill Toolbar */}
      <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
          {/* Blast vs Hardened Toggle */}
          <button
            type="button"
            onClick={() => setIsHardenedMode(false)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              !isHardenedMode
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Blast View</span>
          </button>
          <button
            type="button"
            onClick={() => setIsHardenedMode(true)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              isHardenedMode
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Hardened</span>
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200" />

          {/* Layout Toggle: 2D Serpentine vs Vertical */}
          <button
            type="button"
            onClick={() => setLayout(layout === 'serpentine' ? 'vertical' : 'serpentine')}
            title="Switch between 2D Flow and Vertical Flow"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            {layout === 'serpentine' ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>2D Flow</span>
              </>
            ) : (
              <>
                <ArrowDownUp className="h-3.5 w-3.5" />
                <span>Vertical</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetPositions}
            title="Reset layout"
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            title={isExpanded ? 'Exit fullscreen' : 'Fullscreen whiteboard'}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Spacious Canvas — Scrollable naturally on page + pan/drag inside */}
      <div
        className={
          isExpanded
            ? 'min-h-0 flex-1'
            : layout === 'vertical'
            ? 'h-[1080px] w-full'
            : 'h-[820px] w-full'
        }
      >
        <ReactFlow
          key={layout}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={NODE_TYPES}
          onNodeClick={(_, node) => {
            if (node.type === 'archCard') {
              setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
            }
          }}
          fitView
          fitViewOptions={{ padding: 0.14, maxZoom: 1 }}
          zoomOnScroll={false}
          preventScrolling={false}
          minZoom={0.45}
          maxZoom={1.5}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.1} color="#CBD5E1" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {/* Floating Inspector Popover (opens when user clicks a card) */}
      {selectedItem && (
        <div className="absolute bottom-4 left-1/2 z-20 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <Flame className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-[11px] font-bold text-slate-900">
                    {selectedItem.label} — Risk
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    {selectedItem.securityNote}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-2.5 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-[11px] font-bold text-slate-900">How to Harden</div>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    {selectedItem.hardenedControl}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
