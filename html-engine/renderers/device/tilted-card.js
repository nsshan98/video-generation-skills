import { seg, svgText } from "../helpers.js";
export const id = "tilted-card";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  const tilt = design.blocks.device.tilt || 1.5;
  return `<g opacity="${k.toFixed(2)}" transform="rotate(${tilt} 540 900)"><rect x="220" y="290" width="640" height="1210" rx="60" fill="#f7f5ef" stroke="${design.palette.ink}" stroke-width="8"/>${svgText(540, 370, data.brand || "App", 38, "#10211f", design.typography.displayFont)}</g>`;
}
