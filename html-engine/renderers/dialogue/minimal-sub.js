import { seg, fitFont, svgText } from "../helpers.js";
export const id = "minimal-sub";
export const block = "dialogue";
export function render({ t, data, design }) {
  const k = seg(t, data.start || 0, (data.start || 0) + 0.25);
  const full = `${data.speaker ? data.speaker + " — " : ""}${data.text}`;
  return `<g opacity="${k > 0.05 ? 1 : 0}"><rect x="60" y="485" width="960" height="84" rx="16" fill="#0a0f14"/>${svgText(540, 540, full, fitFont(full, 42, 880), "#f8fafc", design.typography.bodyFont, "middle")}</g>`;
}
