import { seg, svgText } from "../helpers.js";
export const id = "glass-frame";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  return `<g opacity="${k.toFixed(2)}"><rect x="215" y="285" width="650" height="1220" rx="68" fill="${design.palette.surface}" fill-opacity="0.88" stroke="${design.palette.ink}" stroke-opacity="0.35" stroke-width="6"/>${svgText(540, 370, data.brand || "App", 38, design.palette.ink, design.typography.displayFont)}</g>`;
}
