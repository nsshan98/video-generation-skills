import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "pill-toast";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.25);
  const c = design.palette.acc[0];
  const full = `${data.speaker ? data.speaker + ": " : ""}${data.text}`;
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="110" y="460" width="860" height="160" rx="80" fill="${c}"/>${svgText(540, 555, full, fitFont(full, 38, 740), inkOn(c), design.typography.bodyFont)}</g>`;
}
