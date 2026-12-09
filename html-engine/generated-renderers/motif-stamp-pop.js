// Motif-inspired Kinetic Typography: backOut stamp-pop badge title
import { seg, backOut, inkOn, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-stamp-pop";
export const block = "title";
export function render({ t, data, design }) {
  const k = seg(t, 0.08, 0.5);
  const sc = 0.7 + 0.3 * backOut(k);
  const y = design.composition.title.y || 114;
  const sz = fitFont(data.text, design.composition.title.size || 54, 820);
  const w = Math.min(980, String(data.text).length * sz * 0.72 + 120);
  const col = design.palette.acc[0];
  return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(540 ${y}) scale(${sc.toFixed(3)}) rotate(-1.2) translate(-540 ${-y})">
    <rect x="${540 - w / 2}" y="${y - sz * 1.15}" width="${w}" height="${sz * 1.85}" rx="${Math.min(design.shape.radius, 28)}" fill="${col}" stroke="${design.palette.ink}" stroke-width="4"/>
    ${svgText(540, y, data.text, sz, inkOn(col), design.typography.displayFont)}
  </g>`;
}
