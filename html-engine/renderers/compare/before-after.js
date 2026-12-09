import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "before-after";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}"><rect x="100" y="700" width="880" height="150" rx="28" fill="${P.surface}"/>${svgText(540, 790, `✗ ${data.left || "পুরোনো নিয়ম"}`, fitFont(data.left || "পুরোনো নিয়ম", 38, 780), P.ink, design.typography.bodyFont)}<rect x="100" y="900" width="880" height="150" rx="28" fill="${P.acc[0]}"/>${svgText(540, 990, `✓ ${data.right || "নতুন নিয়ম"}`, fitFont(data.right || "নতুন নিয়ম", 38, 780), inkOn(P.acc[0]), design.typography.bodyFont)}</g>`;
}
