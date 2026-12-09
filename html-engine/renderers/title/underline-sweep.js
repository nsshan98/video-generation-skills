import { seg, fitFont, svgText, inkOn } from "../helpers.js";
export const id = "underline-sweep";
export const block = "title";
export function render({ t, data, design }) {
  const op = seg(t, 0.1, 0.55);
  const sw = seg(t, 0.3, 1.0);
  const y = design.composition.title.y || 110;
  const sz = fitFont(data.text, design.composition.title.size || 60, 900);
  const w = Math.min(880, String(data.text).length * sz * 0.6) * sw;
  const bg = design.palette.bg;
  return `<g opacity="${op > 0.05 ? 1 : 0}"><rect x="40" y="${y - sz * 0.9}" width="1000" height="${sz * 1.35}" rx="10" fill="${bg}"/>${svgText(540, y, data.text, sz, inkOn(bg), design.typography.displayFont)}<rect x="${540 - w / 2}" y="${y + 16}" width="${w.toFixed(1)}" height="8" rx="4" fill="${design.palette.acc[0]}"/></g>`;
}
