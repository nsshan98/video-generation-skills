import { seg, svgText } from "../helpers.js";
export const id = "floating-flat";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  const dy = Math.sin(t * 2) * 8;
  return `<g opacity="${k.toFixed(2)}" transform="translate(0 ${dy.toFixed(1)})"><rect x="210" y="300" width="660" height="1190" rx="48" fill="${design.palette.surface}" stroke="${design.palette.acc[0]}" stroke-width="6"/>${svgText(540, 380, data.brand || "App", 38, design.palette.ink, design.typography.displayFont)}</g>`;
}
