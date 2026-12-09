import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "vs-bars";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.6);
  return `<g opacity="${k.toFixed(2)}"><rect x="100" y="760" width="${(400 * k).toFixed(1)}" height="110" rx="24" fill="${P.acc[1]}"/>${svgText(120, 828, data.left || "আগে", fitFont(data.left || "আগে", 34, 340), inkOn(P.acc[1]), design.typography.bodyFont, "start")}<rect x="100" y="920" width="${(840 * k).toFixed(1)}" height="110" rx="24" fill="${P.acc[0]}"/>${svgText(120, 988, data.right || "এখন", fitFont(data.right || "এখন", 34, 760), inkOn(P.acc[0]), design.typography.bodyFont, "start")}</g>`;
}
