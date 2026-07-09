'use client';

import { useMemo } from 'react';
import {
  ReactFlow, Handle, Position, SmoothStepEdge,
  type Node, type Edge, type EdgeProps, type NodeProps, type SmoothStepEdgeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

type WebmailChoice = 'rav' | 'roundcube' | 'snappymail' | 'cypht' | 'none';
type SpamChoice    = 'rspamd' | 'spamassassin';
type OptionalKey   = 'radicale' | 'filebrowser' | 'clamav';

type Props = { webmail: WebmailChoice; spam: SpamChoice; optionals: Set<OptionalKey> };

// ── Palette ───────────────────────────────────────────────────────────────────

const C: Record<string, { bg: string; border: string; text: string; line: string }> = {
  indigo:  { bg: 'bg-indigo-500/10',  border: 'border-indigo-500/25',  text: 'text-indigo-100',  line: '#818cf8' },
  cyan:    { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/25',    text: 'text-cyan-100',    line: '#22d3ee' },
  amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   text: 'text-amber-100',   line: '#fbbf24' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', text: 'text-emerald-100', line: '#34d399' },
  violet:  { bg: 'bg-violet-500/10',  border: 'border-violet-500/25',  text: 'text-violet-100',  line: '#a78bfa' },
};

// ── Remove React Flow's default node box styling ──────────────────────────────

const NS: React.CSSProperties = {
  background: 'transparent', border: 'none', padding: 0, boxShadow: 'none', borderRadius: 0,
};

// ── Invisible handles on all 4 sides (lets smoothstep pick best route) ────────

const HS: React.CSSProperties = { opacity: 0, width: 4, height: 4, minWidth: 4, minHeight: 4, border: 'none' };

function AllHandles() {
  return (
    <>
      <Handle type="source" position={Position.Left}   id="sl" style={HS} isConnectable={false} />
      <Handle type="source" position={Position.Right}  id="sr" style={HS} isConnectable={false} />
      <Handle type="source" position={Position.Top}    id="st" style={HS} isConnectable={false} />
      <Handle type="source" position={Position.Bottom} id="sb" style={HS} isConnectable={false} />
      <Handle type="target" position={Position.Left}   id="tl" style={HS} isConnectable={false} />
      <Handle type="target" position={Position.Right}  id="tr" style={HS} isConnectable={false} />
      <Handle type="target" position={Position.Top}    id="tt" style={HS} isConnectable={false} />
      <Handle type="target" position={Position.Bottom} id="tb" style={HS} isConnectable={false} />
    </>
  );
}

// ── Service node ──────────────────────────────────────────────────────────────

function ServiceNode({ data }: NodeProps) {
  const { name, color, active } = data as { name: string; color: string; active: boolean };
  const s = C[color];
  return (
    <>
      <AllHandles />
      <div
        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${s.bg} ${s.border} ${s.text}`}
        style={{ opacity: active ? 1 : 0.14, transition: 'opacity 0.25s ease' }}
      >
        {name}
      </div>
    </>
  );
}

// ── Naust hub node ────────────────────────────────────────────────────────────

function NaustNode() {
  return (
    <>
      <AllHandles />
      <div className="rounded-lg border border-white/25 bg-white/6 px-3 py-1.5">
        <p className="text-xs font-bold text-white/90 tracking-wide">Naust</p>
      </div>
    </>
  );
}

// ── Pipe edge: smoothstep with explicit corner radius ─────────────────────────

function PipeEdge(props: SmoothStepEdgeProps) {
  return <SmoothStepEdge {...props} pathOptions={{ borderRadius: 10 }} />;
}

const nodeTypes = { service: ServiceNode, naust: NaustNode };
const edgeTypes = { pipe: PipeEdge };

// ── Handle selection: exit Naust from the side closest to each target ─────────

const NAUST_X = 362;
const NAUST_Y = 125;

function handles(nx: number, ny: number) {
  const dx = nx - NAUST_X;
  const dy = ny - NAUST_Y;
  if (Math.abs(dy) > Math.abs(dx)) {
    return dy < 0
      ? { sourceHandle: 'st', targetHandle: 'tb' }
      : { sourceHandle: 'sb', targetHandle: 'tt' };
  }
  return dx < 0
    ? { sourceHandle: 'sl', targetHandle: 'tr' }
    : { sourceHandle: 'sr', targetHandle: 'tl' };
}

// ── Main ──────────────────────────────────────────────────────────────────────

const W = 780;
const H = 340;

export function NetworkDiagram({ webmail, spam, optionals }: Props) {
  const isRspamd      = spam === 'rspamd';
  const isSA          = spam === 'spamassassin';
  const isRav         = webmail === 'rav';
  const isRoundcube   = webmail === 'roundcube';
  const isSnappy      = webmail === 'snappymail';
  const isCypht       = webmail === 'cypht';
  const hasWebmail    = webmail !== 'none';
  const hasRadicale   = optionals.has('radicale');
  const hasFB         = optionals.has('filebrowser');
  const hasClamAV     = optionals.has('clamav');

  const [nodes, edges] = useMemo(() => {
    type Spec = { id: string; x: number; y: number; name: string; color: string; active: boolean };

    const specs: Spec[] = [
      // core - left
      { id: 'nd-nginx',    x: 65,  y: 30,  name: 'nginx',         color: 'indigo',  active: true },
      { id: 'nd-postfix',  x: 170, y: 18,  name: 'Postfix',        color: 'indigo',  active: true },
      { id: 'nd-dovecot',  x: 65,  y: 85,  name: 'Dovecot',        color: 'indigo',  active: true },
      { id: 'nd-fail2ban', x: 175, y: 78,  name: 'fail2ban',       color: 'indigo',  active: true },
      { id: 'nd-le',       x: 105, y: 145, name: "Let's Encrypt",  color: 'indigo',  active: true },
      // DNS - top center
      { id: 'nd-nsd',      x: 255, y: 8,   name: 'NSD',            color: 'cyan',    active: true },
      { id: 'nd-unbound',  x: 355, y: 8,   name: 'Unbound',        color: 'cyan',    active: true },
      // spam - top-right
      { id: 'nd-rspamd',   x: 505, y: 18,  name: 'rspamd',         color: 'amber',   active: isRspamd },
      { id: 'nd-redis',    x: 605, y: 30,  name: 'Redis',          color: 'amber',   active: isRspamd },
      { id: 'nd-sa',       x: 500, y: 75,  name: 'SpamAssassin',   color: 'amber',   active: isSA },
      { id: 'nd-opendkim', x: 605, y: 82,  name: 'OpenDKIM',       color: 'amber',   active: isSA },
      { id: 'nd-opendmarc',x: 505, y: 133, name: 'OpenDMARC',      color: 'amber',   active: isSA },
      { id: 'nd-postgrey', x: 605, y: 138, name: 'Postgrey',       color: 'amber',   active: isSA },
      // webmail - right
      { id: 'nd-rav',      x: 505, y: 193, name: 'Rav',            color: 'emerald', active: isRav },
      { id: 'nd-roundcube',x: 605, y: 193, name: 'Roundcube',      color: 'emerald', active: isRoundcube },
      { id: 'nd-snappy',   x: 505, y: 235, name: 'SnappyMail',     color: 'emerald', active: isSnappy },
      { id: 'nd-cypht',    x: 608, y: 235, name: 'Cypht',          color: 'emerald', active: isCypht },
      // addons - bottom
      { id: 'nd-radicale', x: 230, y: 290, name: 'Radicale',       color: 'violet',  active: hasRadicale },
      { id: 'nd-fb',       x: 345, y: 300, name: 'FileBrowser',    color: 'violet',  active: hasFB },
      { id: 'nd-clamav',   x: 455, y: 290, name: 'ClamAV',         color: 'violet',  active: hasClamAV },
    ];

    const nodes: Node[] = [
      { id: 'nd-naust', type: 'naust', position: { x: NAUST_X, y: NAUST_Y }, data: {}, style: NS },
      ...specs.map(s => ({
        id: s.id, type: 'service' as const,
        position: { x: s.x, y: s.y },
        data: { name: s.name, color: s.color, active: s.active },
        style: NS,
      })),
    ];

    const edges: Edge[] = specs.map(s => ({
      id: `e-${s.id}`,
      source: 'nd-naust',
      target: s.id,
      type: 'pipe',
      ...handles(s.x, s.y),
      style: {
        stroke: C[s.color].line,
        strokeWidth: 2,
        opacity: s.active ? 0.5 : 0.07,
        transition: 'opacity 0.25s ease',
      },
    }));

    return [nodes, edges];
  }, [webmail, spam, optionals]);

  return (
    <div className="overflow-x-auto">
      <div style={{ width: W, height: H }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={false}
          panOnScroll={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          style={{ background: 'transparent' }}
          proOptions={{ hideAttribution: true }}
        />
      </div>
    </div>
  );
}
