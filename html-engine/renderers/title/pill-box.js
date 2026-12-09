import { seg, inkOn, fitFont, svgText, surfaceContrastHex } from "../helpers.js";
export const id = "pill-box";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const y = design.composition.title.y || 110;
  const sz = fitFont(data.text, design.composition.title.size || 56, 800);
  const w = Math.min(960, String(data.text).length * sz * 0.62 + 80);
  const col = surfaceContrastHex(design.palette.acc[1], 5.6);
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="${540 - w / 2}" y="${y - sz * 0.9}" width="${w}" height="${sz * 1.4}" rx="${design.shape.radius}" fill="${col}"/>${svgText(540, y, data.text, sz, inkOn(col), design.typography.displayFont)}</g>`;
}
