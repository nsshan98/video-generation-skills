// Motif-inspired Explainer Infographic: semicircular progress meter with animated needle
import { seg, bnMoney, bnNum, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-progress-meter";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const cy = (design.composition.chart.cy || 960) + 60;
  const total = Math.max(1, data.total || 10000);
  const sumDed = (data.items || []).reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const ratio = rem / total;
  const k = seg(t, 0.6, 5.8);
  const curRatio = 1 - (1 - ratio) * k;
  const R = 190;
  const C = Math.PI * R;
  const ang = -180 + curRatio * 180;
  const rad = (ang * Math.PI) / 180;
  const nx = 540 + (R - 26) * Math.cos(rad);
  const ny = cy + (R - 26) * Math.sin(rad);
  return `<path d="M${540 - R} ${cy} A${R} ${R} 0 0 1 ${540 + R} ${cy}" fill="none" stroke="${P.surface}" stroke-width="44" stroke-linecap="round"/>
    <path d="M${540 - R} ${cy} A${R} ${R} 0 0 1 ${540 + R} ${cy}" fill="none" stroke="${P.acc[0]}" stroke-width="44" stroke-linecap="round" stroke-dasharray="${(C * curRatio).toFixed(1)} ${(C * 2).toFixed(1)}"/>
    <line x1="540" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="540" cy="${cy}" r="18" fill="${P.acc[1]}"/>
    ${svgText(540, cy + 72, `${data.remainLabel || "আসল বাকি"}: ${bnMoney(rem)} (${bnNum(Math.round(curRatio * 100))}%)`, fitFont(data.remainLabel || "আসল বাকি", 36, 760), P.ink, design.typography.displayFont)}`;
}
