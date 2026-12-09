import { seg, fitFont, svgText, inkOn } from "../helpers.js";
export const id = "centered";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const y = design.composition.title.y || 110;
  const sz = fitFont(data.text, design.composition.title.size || 62, 920);
  const bg = design.palette.bg;
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="40" y="${y - sz * 0.9}" width="1000" height="${sz * 1.3}" rx="12" fill="${bg}"/>${svgText(540, y, data.text, sz, inkOn(bg), design.typography.displayFont)}</g>`;
}
