import React from 'react';
import type { MachineIllustrationId } from '../types/graph';

interface MachineIconProps {
  type: MachineIllustrationId;
  size?: number;
}

/** Pure SVG <g> glyph for embedding directly inside the graph SVG without <foreignObject> */
export const MachineSvgGlyph: React.FC<{ type: MachineIllustrationId; size?: number }> = ({ type, size = 24 }) => {
  const s = size / 36;
  const tx = -size / 2;
  const ty = -size / 2;

  let body: React.ReactNode;
  switch (type) {
    case 'filler':
      body = (
        <>
          <rect x="7" y="8" width="22" height="6" rx="2" fill="#0F172A" />
          <path d="M11 14v5M18 14v5M25 14v5" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
          <rect x="9" y="21" width="4" height="9" rx="1" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.2" />
          <rect x="16" y="21" width="4" height="9" rx="1" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.2" />
          <rect x="23" y="21" width="4" height="9" rx="1" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <line x1="5" y1="31" x2="31" y2="31" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
      break;
    case 'capper':
      body = (
        <>
          <rect x="13" y="6" width="10" height="7" rx="1.5" fill="#0F172A" />
          <line x1="18" y1="13" x2="18" y2="19" stroke="#D97706" strokeWidth="2.4" />
          <rect x="14" y="19" width="8" height="3.2" rx="1" fill="#D97706" />
          <path d="M13 23.5h10l1 6.5H12l1-6.5z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.3" />
          <path d="M9 12h4M23 12h4" stroke="#64748B" strokeWidth="1.3" strokeDasharray="2 2" />
        </>
      );
      break;
    case 'blower':
      body = (
        <>
          <rect x="6" y="11" width="9" height="14" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.3" />
          <line x1="8" y1="15" x2="13" y2="15" stroke="#D97706" strokeWidth="1.5" />
          <line x1="8" y1="19" x2="13" y2="19" stroke="#D97706" strokeWidth="1.5" />
          <path d="M15 18h4" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="19" y="8" width="11" height="20" rx="2" fill="#0F172A" />
          <path d="M24.5 12c2.2 0 3.2 2.4 3.2 6s-1 6-3.2 6-3.2-2.4-3.2-6 1-6 3.2-6z" fill="#38BDF8" />
        </>
      );
      break;
    case 'ro':
      body = (
        <>
          <rect x="5" y="10" width="26" height="5" rx="2.5" fill="#0284C7" />
          <rect x="5" y="17.5" width="26" height="5" rx="2.5" fill="#0369A1" />
          <rect x="5" y="25" width="26" height="4" rx="2" fill="#0F172A" />
          <line x1="9" y1="10" x2="9" y2="29" stroke="#E0F2FE" strokeWidth="1.4" />
          <line x1="27" y1="10" x2="27" y2="29" stroke="#38BDF8" strokeWidth="1.4" />
        </>
      );
      break;
    case 'compressor':
      body = (
        <>
          <rect x="7" y="10" width="22" height="16" rx="2.5" fill="#0F172A" />
          <circle cx="15" cy="18" r="4.5" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="23" cy="18" r="3" fill="none" stroke="#F59E0B" strokeWidth="1.6" />
          <path d="M12 29h12" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </>
      );
      break;
    case 'labeller':
      body = (
        <>
          <circle cx="10" cy="13" r="4.2" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <circle cx="26" cy="13" r="4.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <rect x="10" y="17.2" width="16" height="6" rx="1" fill="#0F172A" />
          <line x1="8" y1="27" x2="28" y2="27" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </>
      );
      break;
    case 'palletizer':
      body = (
        <>
          <rect x="7" y="23" width="7" height="6" rx="1" fill="#0284C7" />
          <rect x="15" y="23" width="7" height="6" rx="1" fill="#0369A1" />
          <rect x="11" y="16" width="7" height="6" rx="1" fill="#0F172A" />
          <path d="M26 29V11l-7 3" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="5" y1="30" x2="31" y2="30" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
      break;
    case 'washer':
      body = (
        <>
          <rect x="11" y="10" width="14" height="17" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="15" y="6" width="6" height="4" rx="1" fill="#0F172A" />
          <path d="M14 19c1.5-2 3-2 4.5 0s3 2 4.5 0" stroke="#0369A1" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="6" y1="30" x2="30" y2="30" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
      break;
    case 'lab':
    default:
      body = (
        <>
          <path d="M14 8h8v5l5 12a3 3 0 01-2.8 4H11.8A3 3 0 019 25l5-12V8z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <line x1="12" y1="22" x2="24" y2="22" stroke="#0284C7" strokeWidth="2" />
          <circle cx="16" cy="25" r="1.4" fill="#D97706" />
          <circle cx="21" cy="24" r="1.1" fill="#0369A1" />
        </>
      );
      break;
  }

  return (
    <g transform={`translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${s.toFixed(4)})`} pointerEvents="none">
      {body}
    </g>
  );
};

/** Standalone HTML-friendly technical 2D SVG schematic wrapper */
export const MachineIcon: React.FC<MachineIconProps> = ({ type, size = 28 }) => (
  <svg width={size} height={size} viewBox="-18 -18 36 36" fill="none" aria-hidden="true">
    <MachineSvgGlyph type={type} size={36} />
  </svg>
);
