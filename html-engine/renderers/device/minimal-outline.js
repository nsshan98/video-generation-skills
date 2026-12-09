import { seg, svgText } from "../helpers.js";
export const id = "minimal-outline";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  return `<g opacity="${k.toFixed(2)}"><rect x="225" y="295" width="630" height="1200" rx="56" fill="${design.palette.bg}" stroke="${design.palette.acc[0]}" stroke-width="10"/>${svgText(540, 375, data.brand || "App", 38, design.palette.acc[0], design.typography.displayFont)}</g>`;
}
