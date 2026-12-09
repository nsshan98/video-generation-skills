import { seg, fitFont, svgText, inkOn, ensureContrastHex } from "../helpers.js";
export const id = "top-banner";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.15);
  const bg = design.palette.surface;
  const spCol = ensureContrastHex(design.palette.acc[0], bg, 4.8);
  const txCol = inkOn(bg);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="60" y="390" width="960" height="180" rx="28" fill="${bg}" stroke="${design.palette.acc[0]}" stroke-width="4"/>${svgText(540, 450, data.speaker || "", 26, spCol, design.typography.bodyFont)}${svgText(540, 515, data.text, fitFont(data.text, 42, 860), txCol, design.typography.bodyFont)}</g>`;
}
