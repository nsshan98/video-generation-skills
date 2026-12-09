import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "badge-duel";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}"><rect x="80" y="770" width="380" height="180" rx="90" fill="${P.acc[1]}"/>${svgText(270, 875, data.left || "আগে", fitFont(data.left || "আগে", 38, 320), inkOn(P.acc[1]), design.typography.bodyFont)}<circle cx="540" cy="860" r="46" fill="${P.surface}"/>${svgText(540, 874, "VS", 30, P.ink, design.typography.displayFont)}<rect x="620" y="770" width="380" height="180" rx="90" fill="${P.acc[0]}"/>${svgText(810, 875, data.right || "এখন", fitFont(data.right || "এখন", 38, 320), inkOn(P.acc[0]), design.typography.bodyFont)}</g>`;
}
