import { seg, svgText } from "../helpers.js";
export const id = "bezel-light";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  return `<g opacity="${k.toFixed(2)}"><rect x="220" y="290" width="640" height="1210" rx="70" fill="#f7f5ef" stroke="#1d2f33" stroke-width="10"/>${svgText(540, 370, data.brand || "App", 38, design.palette.acc[0], design.typography.displayFont)}</g>`;
}
