import React, { useMemo, useState } from 'react';
import { ArrowRight, GitBranch, X } from 'lucide-react';
import { findShortestPath, type KnowledgeGraph } from '../data/graphBuilder';
import { NODE_VISUALS, PROVENANCE_LABELS } from '../utils/nodeVisuals';

interface PathFinderProps {
  open: boolean;
  graph: KnowledgeGraph;
  initialStartId?: string;
  onHighlightPath: (path: { nodeIds: string[]; edgeIds: string[] }, label: string) => void;
  onClearPath: () => void;
  onClose: () => void;
}

const PRESET_TRACES: { label: string; from: string; to: string }[] = [
  { label: 'RO-02 ΔP Sensor → Water Ratio KPI', from: 'TAG-RO02-DP', to: 'KPI-WATER-RATIO' },
  { label: 'Cap Lot B → Customer DC Bekasi', from: 'LOT-CAP-2611B', to: 'CUST-MT-01' },
  { label: 'HP Compressor → Unit Cost KPI', from: 'M-CMP-HP1', to: 'KPI-COST-1K' },
  { label: 'UU PDP Reg → Complaint Dataset', from: 'REG-UU-PDP', to: 'DS-CUST-CMP' },
];

export const PathFinderModal: React.FC<PathFinderProps> = ({
  open,
  graph,
  initialStartId,
  onHighlightPath,
  onClearPath,
  onClose,
}) => {
  const [fromId, setFromId] = useState(initialStartId ?? 'TAG-RO02-DP');
  const [toId, setToId] = useState('KPI-WATER-RATIO');

  const selectable = useMemo(
    () =>
      graph.nodes
        .filter((n) => !['oem'].includes(n.nodeClass))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [graph]
  );

  const trace = useMemo(() => findShortestPath(graph, fromId, toId, 10), [graph, fromId, toId]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B34]/35 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-label="Trace semantic path between two graph entities"
      onClick={onClose}
    >
      <div className="w-full max-w-[600px] border border-[#CBD5E1] bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#0B1B34]">
            <GitBranch className="h-4 w-4 text-[#0284C7]" />
            Trace Cross-Department Semantic Path
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-[#64748B] hover:text-[#0B1B34] cursor-pointer" aria-label="Close path tracer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-sans text-[10px] text-[#64748B]">Source Entity</span>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#0B1B34]"
              >
                {selectable.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.shortLabel ?? n.label} ({NODE_VISUALS[n.nodeClass].categoryLabel})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-sans text-[10px] text-[#64748B]">Target Entity</span>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#0B1B34]"
              >
                {selectable.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.shortLabel ?? n.label} ({NODE_VISUALS[n.nodeClass].categoryLabel})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_TRACES.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFromId(p.from);
                  setToId(p.to);
                }}
                className="border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] text-[#334155] hover:border-[#0284C7] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="border border-[#CBD5E1] bg-[#F8FAFC] p-3">
            {trace ? (
              <div className="space-y-2">
                <div className="text-[10px] font-sans text-[#0369A1]">
                  Shortest Semantic Chain · {trace.nodeIds.length - 1} hop(s)
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {trace.nodeIds.map((nid, idx) => {
                    const node = graph.nodeMap.get(nid);
                    const edgeId = trace.edgeIds[idx];
                    const edge = edgeId ? graph.edges.find((e) => e.id === edgeId) : null;
                    return (
                      <React.Fragment key={nid}>
                        <span className="border border-[#CBD5E1] bg-white px-2 py-1 font-medium text-[#0B1B34]">
                          {node?.shortLabel ?? nid}
                        </span>
                        {edge && (
                          <span className="flex items-center gap-0.5 text-[10px] font-sans text-[#B45309]">
                            <ArrowRight className="h-3 w-3" />
                            {edge.relation.replace(/_/g, ' ')}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#64748B]">No semantic route found within 10 hops.</div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                onClearPath();
                onClose();
              }}
              className="border border-[#CBD5E1] px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Clear Highlight
            </button>
            <button
              type="button"
              disabled={!trace}
              onClick={() => {
                if (trace) {
                  onHighlightPath(
                    trace,
                    `Path: ${graph.nodeMap.get(fromId)?.shortLabel ?? fromId} → ${graph.nodeMap.get(toId)?.shortLabel ?? toId}`
                  );
                  onClose();
                }
              }}
              className="bg-[#0284C7] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0369A1] disabled:opacity-40 cursor-pointer"
            >
              Highlight on Graph
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CompareModalProps {
  open: boolean;
  graph: KnowledgeGraph;
  nodeIds: string[];
  onRemoveNode: (id: string) => void;
  onClose: () => void;
}

export const CompareNodesModal: React.FC<CompareModalProps> = ({
  open,
  graph,
  nodeIds,
  onRemoveNode,
  onClose,
}) => {
  if (!open) return null;
  const nodes = nodeIds.map((id) => graph.nodeMap.get(id)).filter((n): n is NonNullable<typeof n> => Boolean(n));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B34]/35 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-label="Compare graph entities side by side"
      onClick={onClose}
    >
      <div className="w-full max-w-[780px] border border-[#CBD5E1] bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0B1B34]">Node Comparison ({nodes.length}/3)</h2>
          <button type="button" onClick={onClose} className="p-1 text-[#64748B] hover:text-[#0B1B34] cursor-pointer" aria-label="Close comparison">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 overflow-x-auto">
          {nodes.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#64748B]">
              Select any node on the graph and click “+ Compare” in its inspector to compare up to 3 entities side by side.
            </div>
          ) : (
            <table className="w-full text-left text-xs border border-[#CBD5E1]">
              <thead className="bg-[#F8FAFC] border-b border-[#CBD5E1]">
                <tr>
                  <th className="w-32 px-3 py-2 font-sans text-[10px] text-[#64748B]">Attribute</th>
                  {nodes.map((n) => (
                    <th key={n.id} className="px-3 py-2 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[#0B1B34]">{n.shortLabel ?? n.label}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveNode(n.id)}
                          className="text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                          aria-label={`Remove ${n.label} from compare`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="px-3 py-2 font-sans text-[10px] text-[#64748B]">Class</td>
                  {nodes.map((n) => <td key={n.id} className="px-3 py-2">{NODE_VISUALS[n.nodeClass].categoryLabel}</td>)}
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[10px] text-[#64748B]">Provenance</td>
                  {nodes.map((n) => <td key={n.id} className={`px-3 py-2 font-sans text-[11px] ${PROVENANCE_LABELS[n.provenance].colorClass}`}>{PROVENANCE_LABELS[n.provenance].label}</td>)}
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[10px] text-[#64748B]">Source System</td>
                  {nodes.map((n) => <td key={n.id} className="px-3 py-2 font-sans text-[11px]">{n.meta.sourceSystem ?? '—'}</td>)}
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[10px] text-[#64748B]">Connections</td>
                  {nodes.map((n) => <td key={n.id} className="px-3 py-2 font-sans tabular-nums">{graph.adjacencyMap.get(n.id)?.length ?? 0} edges</td>)}
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[10px] text-[#64748B]">Summary</td>
                  {nodes.map((n) => <td key={n.id} className="px-3 py-2 text-[11px] text-[#475569]">{n.summary}</td>)}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
