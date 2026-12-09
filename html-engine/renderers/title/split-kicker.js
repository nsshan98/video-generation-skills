import { seg, fitFont, svgText, inkOn, ensureContrastHex } from "../helpers.js";
export const id = "split-kicker";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const y = design.composition.title.y || 120;
  const sz = fitFont(data.text, design.composition.title.size || 58, 900);
  const bg = design.palette.bg;
  const kCol = ensureContrastHex(design.palette.acc[0], bg, 5.2);
  const ky = Math.max(44, y - sz * 1.05 - 14);
  const ty = Math.max(y + 16, ky + sz * 1.05 + 14);
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="40" y="${ky - 32}" width="1000" height="${ty - ky + 56}" rx="12" fill="${bg}"/>${svgText(540, ky, data.kicker || "আজকের বিষয়", 28, kCol, design.typography.bodyFont)}${svgText(540, ty, data.text, sz, inkOn(bg), design.typography.displayFont)}</g>`;
}
