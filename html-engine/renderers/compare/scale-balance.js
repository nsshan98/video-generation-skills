import { seg, fitFont, svgText } from "../helpers.js";
export const id = "scale-balance";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}"><line x1="160" y1="880" x2="920" y2="820" stroke="${P.ink}" stroke-width="8"/><circle cx="540" cy="850" r="18" fill="${P.acc[0]}"/>${svgText(240, 960, data.left || "আগে", fitFont(data.left || "আগে", 36, 300), P.acc[1], design.typography.bodyFont)}${svgText(840, 780, data.right || "এখন", fitFont(data.right || "এখন", 36, 300), P.acc[0], design.typography.bodyFont)}</g>`;
}
