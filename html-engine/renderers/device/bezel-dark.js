import { seg, svgText } from "../helpers.js";
export const id = "bezel-dark";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  return `<g opacity="${k.toFixed(2)}"><rect x="220" y="290" width="640" height="1210" rx="70" fill="#0f172a" stroke="#334155" stroke-width="12"/>${svgText(540, 370, data.brand || "App", 38, design.palette.acc[0], design.typography.displayFont)}</g>`;
}
