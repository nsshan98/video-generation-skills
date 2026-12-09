import { seg, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "split-cta";
export const block = "cta";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.2);
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="90" y="1460" width="280" height="120" rx="28" fill="${design.palette.acc[0]}"/>${svgText(230, 1536, data.brand || "শুরু", fitFont(data.brand || "শুরু", 36, 240), inkOn(design.palette.acc[0]), design.typography.displayFont)}<rect x="380" y="1460" width="610" height="120" rx="28" fill="${design.palette.surface}"/>${svgText(685, 1536, data.text, fitFont(data.text, 38, 560), inkOn(design.palette.surface), design.typography.bodyFont)}</g>`;
}
