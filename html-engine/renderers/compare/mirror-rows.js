import { seg, fitFont, svgText } from "../helpers.js";
export const id = "mirror-rows";
export const block = "compare";
export function render({ t, data, design }) {
  const P = design.palette;
  const k = seg(t, data.start || 0, (data.start || 0) + 0.5);
  return `<g opacity="${k.toFixed(2)}"><line x1="540" y1="700" x2="540" y2="1050" stroke="${P.acc[0]}" stroke-width="6"/>${svgText(490, 880, data.left || "আগে", fitFont(data.left || "আগে", 40, 380), P.ink, design.typography.bodyFont, "end")}${svgText(590, 880, data.right || "এখন", fitFont(data.right || "এখন", 40, 380), P.acc[0], design.typography.bodyFont, "start")}</g>`;
}
