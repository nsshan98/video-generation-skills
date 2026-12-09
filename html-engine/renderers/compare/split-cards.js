import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "split-cards";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}"><rect x="70" y="720" width="440" height="320" rx="${design.shape.radius}" fill="${P.surface}" stroke="${P.acc[1]}" stroke-width="4"/>${svgText(290, 880, data.left || "আগে", fitFont(data.left || "আগে", 40, 380), P.ink, design.typography.bodyFont)}<rect x="570" y="720" width="440" height="320" rx="${design.shape.radius}" fill="${P.acc[0]}"/>${svgText(790, 880, data.right || "এখন", fitFont(data.right || "এখন", 40, 380), inkOn(P.acc[0]), design.typography.bodyFont)}</g>`;
}
