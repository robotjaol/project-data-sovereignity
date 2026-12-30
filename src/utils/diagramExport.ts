import type { KnowledgeGraph } from '../data/graphBuilder';
import type { RoutedEdgePath, TierBandRect, TieredScenarioLayoutResult } from '../engine/scenarioNetworkLayout';

export interface DiagramExportOptions {
  title: string;
  subtitle?: string;
  darkMode?: boolean;
  scale?: number;
  correlationFilter?: 'all' | 'division' | 'system' | 'data';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildStandaloneSvgMarkup(
  graph: KnowledgeGraph,
  layout: TieredScenarioLayoutResult,
  opts: DiagramExportOptions
): { svg: string; width: number; height: number } {
  const dark = Boolean(opts.darkMode);
  const bg = dark ? '#0C0D10' : '#F6F7FA';
  const cardBg = dark ? '#16181F' : '#FFFFFF';
  const textMain = dark ? '#F5F5F7' : '#1D1D1F';
  const textSub = dark ? '#98989D' : '#6E6E73';
  const headerH = 74;
  const pad = 56;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const band of layout.tierBands) {
    minX = Math.min(minX, band.x - 100);
    minY = Math.min(minY, band.y - 24);
    maxX = Math.max(maxX, band.x + band.width + 100);
    maxY = Math.max(maxY, band.y + band.height + 24);
  }
  for (const p of layout.positions.values()) {
    minX = Math.min(minX, p.x - layout.cardWidth / 2 - 40);
    minY = Math.min(minY, p.y - layout.cardHeight / 2 - 24);
    maxX = Math.max(maxX, p.x + layout.cardWidth / 2 + 40);
    maxY = Math.max(maxY, p.y + layout.cardHeight / 2 + 24);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 960;
    maxY = 560;
  }

  const contentW = Math.max(820, maxX - minX);
  const contentH = Math.max(460, maxY - minY);
  const totalW = Math.round(contentW + pad * 2);
  const totalH = Math.round(contentH + headerH + pad * 2);
  const ox = pad - minX;
  const oy = headerH + pad - minY;

  const bandSvg = layout.tierBands
    .map((band: TierBandRect) => {
      const fill = dark ? band.tier.tintDark : band.tier.tintLight;
      const stroke = dark ? band.tier.strokeDark : band.tier.strokeLight;
      return `
        <g transform="translate(${(band.x + ox).toFixed(1)},${(band.y + oy).toFixed(1)})">
          <rect width="${band.width}" height="${band.height}" rx="16" fill="${fill}" stroke="${stroke}" stroke-dasharray="5 4" stroke-width="1.2"/>
          <rect x="0" y="14" width="4" height="${Math.max(20, band.height - 28)}" rx="2" fill="${band.tier.accent}"/>
          <text x="16" y="24" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" fill="${dark ? '#E5E5EA' : band.tier.accent}" letter-spacing="0.6">${escapeXml(band.tier.shortEn.toUpperCase())}</text>
          <text x="210" y="24" font-family="Inter,system-ui,sans-serif" font-size="10.5" fill="${textSub}">${escapeXml(band.tier.subEn)}</text>
          <text x="${band.width - 14}" y="24" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="10.5" font-weight="600" fill="${textSub}">${band.nodeCount} items</text>
        </g>`;
    })
    .join('');

  const edgeSvg = graph.edges
    .filter((e) => layout.edgeRoutes.has(e.id))
    .map((e) => {
      const r: RoutedEdgePath = layout.edgeRoutes.get(e.id)!;
      return `
        <g transform="translate(${ox.toFixed(1)},${oy.toFixed(1)})">
          <path d="${r.d}" fill="none" stroke="${dark ? '#F59E0B' : '#D97706'}" stroke-width="2" stroke-dasharray="6 4"/>
          <rect x="${(r.labelX - 38).toFixed(1)}" y="${(r.labelY - 10).toFixed(1)}" width="76" height="20" rx="10" fill="${cardBg}" stroke="${dark ? '#F59E0B' : '#D97706'}" stroke-width="1.1"/>
          <text x="${r.labelX.toFixed(1)}" y="${(r.labelY + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="9.5" font-weight="600" fill="${dark ? '#FCD34D' : '#92400E'}">${escapeXml(e.relation.replace(/_/g, ' '))}</text>
        </g>`;
    })
    .join('');

  const nodeSvg = [...layout.positions.entries()]
    .map(([id, p]) => {
      const node = graph.nodeMap.get(id);
      if (!node) return '';
      const tierIdx = layout.tierOfNode.get(id) ?? 2;
      const tierColor = ['#0F172A', '#0284C7', '#7C3AED', '#D97706'][tierIdx] ?? '#0071E3';
      const corr = layout.correlations.get(id);
      const corrText = corr ? `Div ${corr.division} · Sys ${corr.system} · Data ${corr.data}` : node.nodeClass;
      const x = p.x + ox - layout.cardWidth / 2;
      const y = p.y + oy - layout.cardHeight / 2;
      const label = node.shortLabel || node.label;
      return `
        <g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
          <rect width="${layout.cardWidth}" height="${layout.cardHeight}" rx="12" fill="${cardBg}" stroke="#0071E3" stroke-width="1.8"/>
          <circle cx="16" cy="22" r="4.5" fill="${tierColor}"/>
          <text x="27" y="25" font-family="Inter,system-ui,sans-serif" font-size="11.5" font-weight="700" fill="${textMain}">${escapeXml(label.length > 23 ? `${label.slice(0, 22)}…` : label)}</text>
          <text x="16" y="47" font-family="Inter,system-ui,sans-serif" font-size="9.8" fill="${textSub}">${escapeXml(corrText)}</text>
        </g>`;
    })
    .join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
  <rect width="${totalW}" height="${totalH}" fill="${bg}"/>
  <rect x="0" y="0" width="${totalW}" height="${headerH}" fill="${dark ? '#111318' : '#FFFFFF'}"/>
  <line x1="0" y1="${headerH}" x2="${totalW}" y2="${headerH}" stroke="${dark ? '#272A33' : '#E5E5EA'}" stroke-width="1"/>
  <text x="32" y="34" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="700" fill="${textMain}">${escapeXml(opts.title)}</text>
  <text x="32" y="54" font-family="Inter,system-ui,sans-serif" font-size="11.5" fill="${textSub}">${escapeXml(opts.subtitle || `PT AQUAVERA NUSANTARA · Diagram Layout: ${layout.layoutType.toUpperCase()} · Filter: ${(opts.correlationFilter || 'all').toUpperCase()} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`)}</text>
  ${bandSvg}
  ${edgeSvg}
  ${nodeSvg}
</svg>`;
  return { svg, width: totalW, height: totalH };
}

export async function exportDiagramAsPng(
  graph: KnowledgeGraph,
  layout: TieredScenarioLayoutResult,
  filename: string,
  opts: DiagramExportOptions
): Promise<void> {
  const { svg, width, height } = buildStandaloneSvgMarkup(graph, layout, opts);
  const scale = opts.scale ?? 2;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = (err) => reject(err);
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function exportDiagramPrintPdf(
  graph: KnowledgeGraph,
  layout: TieredScenarioLayoutResult,
  opts: DiagramExportOptions
): void {
  const { svg } = buildStandaloneSvgMarkup(graph, layout, { ...opts, darkMode: false });
  const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const win = document.createElement('iframe');
  win.style.position = 'fixed';
  win.style.right = '0';
  win.style.bottom = '0';
  win.style.width = '0';
  win.style.height = '0';
  win.style.border = '0';
  document.body.appendChild(win);
  const doc = win.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(win);
    window.print();
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html><head><title>${escapeXml(opts.title)}</title><style>@page{size:landscape;margin:10mm}body{margin:0;display:flex;align-items:center;justify-content:center;background:#fff}img{max-width:100%;max-height:95vh;height:auto}</style></head><body><img src="${dataUri}" /></body></html>`);
  doc.close();
  setTimeout(() => {
    win.contentWindow?.focus();
    win.contentWindow?.print();
    setTimeout(() => document.body.removeChild(win), 1500);
  }, 250);
}
