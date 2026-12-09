import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "banner-full";
export const block = "cta";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.45);
  const c = design.palette.acc[1];
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="40" y="1450" width="1000" height="140" rx="24" fill="${c}"/>${svgText(540, 1536, data.text, fitFont(data.text, 48, 900), inkOn(c), design.typography.displayFont)}</g>`;
}
