import { seg, fitFont, svgText } from "../helpers.js";
export const id = "sharp-comic";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.25);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="130" y="450" width="820" height="190" rx="12" fill="#ffffff" stroke="#10211f" stroke-width="6"/>${svgText(540, 505, data.speaker || "", 26, "#b45309", design.typography.bodyFont)}${svgText(540, 565, data.text, fitFont(data.text, 44, 740), "#10211f", design.typography.bodyFont)}</g>`;
}
