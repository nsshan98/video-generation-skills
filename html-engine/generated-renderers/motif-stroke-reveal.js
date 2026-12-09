// Motif-inspired Kinetic Typography: stroke-to-fill rhythmic title reveal
import { seg, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-stroke-reveal";
export const block = "title";
export function render({ t, data, design }) {
  const k = seg(t, 0.1, 0.7);
  const y = design.composition.title.y || 116;
  const sz = fitFont(data.text, design.composition.title.size || 62, 880);
  return `<g opacity="${seg(t, 0.05, 0.25) > 0.05 ? 1 : 0}">
    ${svgText(540, y, data.text, sz, design.palette.ink, design.typography.displayFont, "middle", `stroke="${design.palette.acc[0]}" stroke-width="${(3 * (1 - k * 0.65)).toFixed(2)}" paint-order="stroke"`)}
  </g>`;
}
