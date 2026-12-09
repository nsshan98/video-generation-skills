import { seg, fitFont, svgText, ensureContrastHex } from "../helpers.js";
export const id = "minimal-link";
export const block = "cta";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.2);
  const col = ensureContrastHex(design.palette.acc[0], design.palette.bg, 5.5);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="80" y="1468" width="920" height="92" rx="18" fill="${design.palette.bg}"/>${svgText(540, 1520, data.text, fitFont(data.text, 48, 860), col, design.typography.displayFont)}<rect x="260" y="1542" width="560" height="6" rx="3" fill="${col}"/></g>`;
}
