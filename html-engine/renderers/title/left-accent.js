import { seg, fitFont, svgText, inkOn } from "../helpers.js";
export const id = "left-accent";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const y = design.composition.title.y || 110;
  const sz = fitFont(data.text, design.composition.title.size || 60, 860);
  const bg = design.palette.bg;
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="48" y="${y - sz * 0.9}" width="984" height="${sz * 1.25}" rx="10" fill="${bg}"/><rect x="64" y="${y - sz * 0.8}" width="12" height="${sz}" rx="6" fill="${design.palette.acc[0]}"/>${svgText(96, y, data.text, sz, inkOn(bg), design.typography.displayFont, "start")}</g>`;
}
