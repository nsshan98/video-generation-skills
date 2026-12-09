import { seg, backOut, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "pill-burst";
export const block = "cta";
export function render({ t, data, design }) {
  const start = data.start || 0;
  const k = seg(t, start, start + 0.5);
  const sc = 0.9 + 0.1 * backOut(k);
  const c = design.palette.acc[0];
  const w = 780;
  return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(540 1520) scale(${sc.toFixed(3)}) translate(-540 -1520)"><rect x="${540 - w / 2}" y="1460" width="${w}" height="120" rx="60" fill="${c}"/>${svgText(540, 1536, data.text, fitFont(data.text, 46, 700), inkOn(c), design.typography.displayFont)}</g>`;
}
