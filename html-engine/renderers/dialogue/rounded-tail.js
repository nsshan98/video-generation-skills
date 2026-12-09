import { seg, fitFont, svgText } from "../helpers.js";
export const id = "rounded-tail";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.25);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="140" y="450" width="800" height="190" rx="44" fill="#ffffff"/><polygon points="520,640 540,668 560,640" fill="#ffffff"/>${svgText(540, 505, data.speaker || "", 26, "#0f766e", design.typography.bodyFont)}${svgText(540, 565, data.text, fitFont(data.text, 44, 720), "#10211f", design.typography.bodyFont)}</g>`;
}
