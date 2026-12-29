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
  Bot,
  Database,
  Flame,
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

interface CustomCardPayload extends Record<string, unknown> {
  item: WhiteboardNodeData;
  isHardenedMode: boolean;
  isSelected: boolean;
}

interface ZoneLanePayload extends Record<string, unknown> {
  title: string;
  tint: string;
}

const ZoneSwimlaneNode: React.FC<NodeProps<Node<ZoneLanePayload>>> = ({ data }) => {
  return (
    <div
      className={`pointer-events-none h-[440px] w-[242px] rounded-3xl border border-dashed p-3.5 ${data.tint}`}
    >
      <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {data.title}
      </div>
    </div>
  );
};

const ArchitectureCardNode: React.FC<NodeProps<Node<CustomCardPayload>>> = ({ data }) => {
  const { item, isHardenedMode, isSelected } = data;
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

  const showCriticalPulse =
    !isHardenedMode && (item.riskLevel === 'critical' || item.riskLevel === 'high');

  if (isThreatNote) {
    return (
      <div
        className={`relative w-[212px] rounded-2xl border p-3.5 transition-all ${
          isHardenedMode
            ? '-rotate-1 border-emerald-200 bg-emerald-50/95 text-emerald-950 shadow-sm'
            : '-rotate-2 border-amber-300 bg-[#FFFBEB] text-slate-900 shadow-md'
        } ${isSelected ? 'ring-2 ring-slate-900' : ''}`}
      >
        <Handle
          type="source"
          position={Position.Top}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-rose-500"
        />
        <Handle
          type="target"
          position={Position.Bottom}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-rose-500"
        />
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
              isHardenedMode ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            {isHardenedMode ? (
              <>
                <ShieldCheck className="h-2.5 w-2.5" /> Mitigated
              </>
            ) : (
              <>
                <Flame className="h-2.5 w-2.5" /> Blast Pin
              </>
            )}
          </span>
        </div>
        <div className="mt-2 font-display text-xs font-bold leading-snug">{item.label}</div>
      </div>
    );
  }

  const borderStyle = isHardenedMode
    ? 'border-emerald-300 bg-white'
    : item.riskLevel === 'critical'
    ? 'border-rose-400 bg-white'
    : item.riskLevel === 'high'
    ? 'border-amber-300 bg-white'
    : 'border-slate-200 bg-white';

  const badgeStyle = isHardenedMode
    ? 'bg-emerald-50 text-emerald-700'
    : item.riskLevel === 'critical'
    ? 'bg-rose-50 text-rose-700'
    : item.riskLevel === 'high'
    ? 'bg-amber-50 text-amber-800'
    : 'bg-slate-100 text-slate-600';

  return (
    <div
      className={`relative w-[212px] rounded-2xl border-2 p-3.5 shadow-sm transition-all ${borderStyle} ${
        isSelected ? 'ring-4 ring-slate-900/10 -translate-y-0.5 shadow-md' : 'hover:-translate-y-0.5'
      }`}
    >
      {showCriticalPulse && (
        <span className="pointer-events-none absolute -inset-2 -z-10 rounded-[22px] border border-rose-400/50 bg-rose-500/5 animate-pulse" />
      )}

      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-700"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-700"
      />
      <Handle
        type="target"
        id="bottom-target"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400"
      />

      <div className="flex items-center justify-between gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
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
        <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${badgeStyle}`}>
          {isHardenedMode ? 'SHIELDED' : item.protocolOrBadge}
        </span>
      </div>

      <div className="mt-2.5 font-display text-xs font-bold leading-snug text-slate-900">
        {item.label}
      </div>
      <div className="mt-0.5 truncate text-[11px] text-slate-500">{item.subtitle}</div>
    </div>
  );
};

const NODE_TYPES = {
  zoneSwimlane: ZoneSwimlaneNode,
  archCard: ArchitectureCardNode,
};

const ZONE_X: Record<WhiteboardZone, number> = {
  actor: 28,
  'ai-runtime': 296,
  bridge: 564,
  'target-data': 832,
};

export const ThreatWhiteboard: React.FC<ThreatWhiteboardProps> = ({ nodesData, edgesData }) => {
  const [isHardenedMode, setIsHardenedMode] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    nodesData.find((n) => n.kind === 'mcp-bridge' || n.kind === 'threat-note')?.id ||
      nodesData[0]?.id ||
      null
  );
  const [isExpanded, setIsExpanded] = useState(false);

  const buildLayout = useCallback(
    (hardened: boolean, activeId: string | null): { nodes: Node[]; edges: Edge[] } => {
      const swimlanes: Node<ZoneLanePayload>[] = [
        {
          id: 'lane-actor',
          type: 'zoneSwimlane',
          position: { x: 14, y: 18 },
          draggable: false,
          selectable: false,
          data: { title: '01 • Initiator', tint: 'border-slate-200 bg-slate-50/40' },
        },
        {
          id: 'lane-ai',
          type: 'zoneSwimlane',
          position: { x: 282, y: 18 },
          draggable: false,
          selectable: false,
          data: { title: '02 • AI Runtime', tint: 'border-sky-200/80 bg-sky-50/25' },
        },
        {
          id: 'lane-bridge',
          type: 'zoneSwimlane',
          position: { x: 550, y: 18 },
          draggable: false,
          selectable: false,
          data: {
            title: '03 • Trust Bridge',
            tint: hardened
              ? 'border-emerald-200 bg-emerald-50/25'
              : 'border-rose-200 bg-rose-50/25',
          },
        },
        {
          id: 'lane-target',
          type: 'zoneSwimlane',
          position: { x: 818, y: 18 },
          draggable: false,
          selectable: false,
          data: { title: '04 • Target Data', tint: 'border-amber-200/80 bg-amber-50/20' },
        },
      ];

      const zoneCounts: Record<WhiteboardZone, number> = {
        actor: 0,
        'ai-runtime': 0,
        bridge: 0,
        'target-data': 0,
      };

      const cardNodes: Node<CustomCardPayload>[] = nodesData.map((item) => {
        const zone = ZONE_X[item.zone] !== undefined ? item.zone : 'bridge';
        const idxInZone = zoneCounts[zone];
        zoneCounts[zone] += 1;

        const baseY = item.kind === 'threat-note' ? 295 : 105 + idxInZone * 140;

        return {
          id: item.id,
          type: 'archCard',
          position: { x: ZONE_X[zone], y: baseY },
          data: {
            item,
            isHardenedMode: hardened,
            isSelected: item.id === activeId,
          },
        };
      });

      const builtEdges: Edge[] = edgesData.map((e) => {
        const isAttack = e.isAttackVector && !hardened;
        const strokeColor = hardened
          ? '#059669'
          : e.isAttackVector
          ? '#E11D48'
          : '#64748B';

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: hardened && e.hardenedLabel ? e.hardenedLabel : e.label,
          animated: isAttack,
          className: isAttack ? 'animated-threat-edge' : '',
          labelStyle: {
            fill: hardened ? '#065F46' : isAttack ? '#9F1239' : '#334155',
            fontWeight: 700,
            fontSize: 10,
            fontFamily: 'JetBrains Mono, monospace',
          },
          labelBgStyle: {
            fill: hardened ? '#ECFDF5' : isAttack ? '#FFF1F2' : '#FFFFFF',
            stroke: hardened ? '#A7F3D0' : isAttack ? '#FECDD3' : '#E2E8F0',
            strokeWidth: 1,
          },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 99,
          style: {
            stroke: strokeColor,
            strokeWidth: isAttack ? 2.4 : 1.8,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
            width: 16,
            height: 16,
          },
        };
      });

      return { nodes: [...swimlanes, ...cardNodes], edges: builtEdges };
    },
    [nodesData, edgesData]
  );

  const initialGraph = useMemo(
    () => buildLayout(isHardenedMode, selectedNodeId),
    [buildLayout, isHardenedMode, selectedNodeId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialGraph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialGraph.edges);

  useEffect(() => {
    const fresh = buildLayout(isHardenedMode, selectedNodeId);
    setNodes((prev) => {
      const prevPos = new Map(prev.map((n) => [n.id, n.position]));
      const sameIds =
        prev.length === fresh.nodes.length &&
        prev.every((n) => fresh.nodes.some((f) => f.id === n.id));
      return fresh.nodes.map((n) =>
        sameIds && prevPos.has(n.id) ? { ...n, position: prevPos.get(n.id)! } : n
      );
    });
    setEdges(fresh.edges);
  }, [isHardenedMode, selectedNodeId, buildLayout, setNodes, setEdges]);

  const handleResetPositions = () => {
    const fresh = buildLayout(isHardenedMode, selectedNodeId);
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
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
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

      {/* Canvas */}
      <div className={isExpanded ? 'min-h-0 flex-1' : 'h-[530px] w-full'}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={NODE_TYPES}
          onNodeClick={(_, node) => {
            if (node.type === 'archCard') {
              setSelectedNodeId(node.id);
            }
          }}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.45}
          maxZoom={1.6}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.1} color="#CBD5E1" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {/* Floating Inspector Drawer at Bottom */}
      {selectedItem && (
        <div className="absolute bottom-4 left-1/2 z-20 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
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
