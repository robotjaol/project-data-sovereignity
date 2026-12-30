import React, { useState } from 'react';
import { Link2, Plus, X } from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import type { CustomEntityInput, EdgeRelation, NodeClass, TerritoryId } from '../types/graph';
import type { StoredCustomEdge } from '../utils/storage';

interface LiveAddAssetModalProps {
  open: boolean;
  graph: KnowledgeGraph;
  defaultParentId?: string;
  onAddEntity: (input: CustomEntityInput) => void;
  onAddEdge: (edge: StoredCustomEdge) => void;
  onClose: () => void;
}

const NODE_CLASS_OPTIONS: { id: NodeClass; label: string }[] = [
  { id: 'instrument', label: 'Sensor / Instrument' },
  { id: 'machine', label: 'Machine / Equipment' },
  { id: 'dataset', label: 'Dataset / Logbook' },
  { id: 'software_platform', label: 'System / Software' },
  { id: 'kpi', label: 'KPI / Target' },
  { id: 'role', label: 'Role / Owner' },
];

const RELATION_OPTIONS: { id: EdgeRelation; label: string }[] = [
  { id: 'monitors', label: 'monitors' },
  { id: 'measures', label: 'measures' },
  { id: 'produces', label: 'produces' },
  { id: 'affects', label: 'affects' },
  { id: 'validates', label: 'validates' },
  { id: 'owns', label: 'owns' },
  { id: 'derived_from', label: 'derived from' },
];

export const LiveAddAssetModal: React.FC<LiveAddAssetModalProps> = ({
  open,
  graph,
  defaultParentId = 'ZONE-SHOP-FLOOR',
  onAddEntity,
  onAddEdge,
  onClose,
}) => {
  const [tab, setTab] = useState<'asset' | 'link'>('asset');
  const [label, setLabel] = useState('');
  const [nodeClass, setNodeClass] = useState<NodeClass>('instrument');
  const [parentId, setParentId] = useState(
    graph.nodeMap.has(defaultParentId) ? defaultParentId : 'ZONE-SHOP-FLOOR'
  );
  const [territory, setTerritory] = useState<Exclude<TerritoryId, 'root'>>('shop_floor');
  const [summary, setSummary] = useState('');

  const [sourceId, setSourceId] = useState('M-RO-02');
  const [targetId, setTargetId] = useState('KPI-WATER-RATIO');
  const [relation, setRelation] = useState<EdgeRelation>('affects');
  const [detail, setDetail] = useState('');

  if (!open) return null;

  const anchorOptions = graph.nodes
    .filter((n) =>
      ['territory', 'domain', 'department', 'machine', 'dataset', 'kpi', 'software_platform'].includes(
        n.nodeClass
      )
    )
    .slice(0, 120);

  const handleSubmitAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onAddEntity({
      label: label.trim(),
      nodeClass,
      parentId,
      territory,
      summary: summary.trim() || `Custom ${nodeClass} added live to diagram.`,
    });
    setLabel('');
    setSummary('');
    onClose();
  };

  const handleSubmitLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !targetId || sourceId === targetId) return;
    onAddEdge({
      id: `CUST-EDGE-${Date.now()}`,
      source: sourceId,
      target: targetId,
      relation,
      detail: detail.trim() || 'Live custom correlation link',
    });
    setDetail('');
    onClose();
  };

  return (
    <div
      data-testid="live-add-asset-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Add Custom Asset or Correlation Link"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-[#16181D] text-[#0F172A] dark:text-[#F5F5F7] shadow-2xl apple-sheet-in">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-white/10 px-5 py-3.5">
          <h2 className="text-sm font-bold">Edit Diagram Live</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#64748B] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-[#E2E8F0] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] px-5 pt-2">
          <button
            type="button"
            onClick={() => setTab('asset')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'asset'
                ? 'border-[#0071E3] text-[#0071E3]'
                : 'border-transparent text-[#64748B]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" /> Add Asset / Data
          </button>
          <button
            type="button"
            onClick={() => setTab('link')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'link'
                ? 'border-[#0071E3] text-[#0071E3]'
                : 'border-transparent text-[#64748B]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" /> Add Link
          </button>
        </div>

        {tab === 'asset' ? (
          <form onSubmit={handleSubmitAsset} className="p-5 space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Name</span>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Inline Turbidity Meter TB-04"
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-3 py-2 focus:border-[#0071E3] focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Category</span>
                <select
                  value={nodeClass}
                  onChange={(e) => setNodeClass(e.target.value as NodeClass)}
                  className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
                >
                  {NODE_CLASS_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Zone</span>
                <select
                  value={territory}
                  onChange={(e) => setTerritory(e.target.value as Exclude<TerritoryId, 'root'>)}
                  className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
                >
                  <option value="shop_floor">Shop Floor</option>
                  <option value="top_floor">Top Floor</option>
                  <option value="business">Business</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Attach Under Parent</span>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
              >
                {anchorOptions.map((n) => (
                  <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Purpose / Notes</span>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What does this asset measure or decide?"
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-3 py-2 focus:border-[#0071E3] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0071E3] py-2 text-xs font-semibold text-white hover:bg-[#0077ED] cursor-pointer"
            >
              Add to Live Graph
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitLink} className="p-5 space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">From Node</span>
              <select
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
              >
                {anchorOptions.map((n) => (
                  <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Relation</span>
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value as EdgeRelation)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
              >
                {RELATION_OPTIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">To Node</span>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-2.5 py-2"
              >
                {anchorOptions.map((n) => (
                  <option key={n.id} value={n.id}>{n.label} ({n.id})</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-[#475569] dark:text-[#CBD5E1]">Evidence / Why Connected</span>
              <input
                type="text"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="e.g., High turbidity triggers RO membrane CIP"
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-black/25 px-3 py-2 focus:border-[#0071E3] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0071E3] py-2 text-xs font-semibold text-white hover:bg-[#0077ED] cursor-pointer"
            >
              Connect Nodes Live
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
