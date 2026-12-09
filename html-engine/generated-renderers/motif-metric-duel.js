// Motif-inspired Compare: side-by-side KPI cards with delta badge
import { seg, inkOn, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-metric-duel";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}">
    <rect x="80" y="700" width="420" height="340" rx="32" fill="${P.surface}" stroke="${P.acc[1]}" stroke-width="5"/>
    ${svgText(290, 880, data.left || "আগে", fitFont(data.left || "আগে", 38, 360), P.ink, design.typography.bodyFont)}
    <rect x="580" y="700" width="420" height="340" rx="32" fill="${P.acc[0]}"/>
    ${svgText(790, 880, data.right || "এখন", fitFont(data.right || "এখন", 38, 360), inkOn(P.acc[0]), design.typography.bodyFont)}
  </g>`;
}
