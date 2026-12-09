import { seg, fitFont, svgText, inkOn, ensureContrastHex } from "../helpers.js";
export const id = "quote-card";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.15);
  const bg = design.palette.surface;
  const spCol = ensureContrastHex(design.palette.acc[1], bg, 4.8);
  const txCol = inkOn(bg);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="140" y="450" width="800" height="190" rx="24" fill="${bg}"/><rect x="140" y="450" width="16" height="190" rx="8" fill="${design.palette.acc[1]}"/>${svgText(190, 505, data.speaker || "", 26, spCol, design.typography.bodyFont, "start")}${svgText(190, 568, data.text, fitFont(data.text, 40, 710), txCol, design.typography.bodyFont, "start")}</g>`;
}
