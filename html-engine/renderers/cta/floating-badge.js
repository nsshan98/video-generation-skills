import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "floating-badge";
export const block = "cta";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.4);
  const dy = (1 - k) * 40;
  const c = design.palette.acc[0];
  return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(0 ${dy.toFixed(1)})"><rect x="140" y="1470" width="800" height="110" rx="55" fill="${c}" stroke="${design.palette.ink}" stroke-width="3"/>${svgText(540, 1540, data.text, fitFont(data.text, 44, 720), inkOn(c), design.typography.displayFont)}</g>`;
}
