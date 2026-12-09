import { seg, fitFont, svgText, inkOn, ensureContrastHex } from "../helpers.js";
export const id = "card-action";
export const block = "cta";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.2);
  const bg = design.palette.surface;
  const brCol = ensureContrastHex(design.palette.acc[0], bg, 4.8);
  const txCol = inkOn(bg);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="110" y="1410" width="860" height="200" rx="${design.shape.radius}" fill="${bg}" stroke="${design.palette.acc[0]}" stroke-width="4"/>${svgText(540, 1490, data.brand || "BikroyPlus", 44, brCol, design.typography.displayFont)}${svgText(540, 1560, data.text, fitFont(data.text, 40, 780), txCol, design.typography.bodyFont)}</g>`;
}
