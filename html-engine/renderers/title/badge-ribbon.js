import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "badge-ribbon";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const y = design.composition.title.y || 110;
  const sz = fitFont(data.text, design.composition.title.size || 54, 860);
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="40" y="${y - sz * 0.9}" width="1000" height="${sz * 1.45}" rx="18" fill="${design.palette.surface}" stroke="${design.palette.acc[0]}" stroke-width="3"/>${svgText(540, y, data.text, sz, inkOn(design.palette.surface), design.typography.displayFont)}</g>`;
}
