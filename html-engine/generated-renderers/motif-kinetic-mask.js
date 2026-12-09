// Motif-inspired Kinetic Typography: masked vertical slide-up reveal with accent bar
import { seg, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-kinetic-mask";
export const block = "title";
export function render({ t, data, design }) {
  const k = seg(t, 0.08, 0.55);
  const y = design.composition.title.y || 116;
  const sz = fitFont(data.text, design.composition.title.size || 60, 880);
  const dy = (1 - k) * (sz + 24);
  return `<defs><clipPath id="mkclip"><rect x="60" y="${y - sz}" width="960" height="${sz * 1.35}"/></clipPath></defs>
    <g clip-path="url(#mkclip)">
      <g transform="translate(0 ${dy.toFixed(1)})">
        ${svgText(540, y, data.text, sz, design.palette.ink, design.typography.displayFont)}
      </g>
    </g>
    <rect x="${(540 - 220 * k).toFixed(1)}" y="${y + 18}" width="${(440 * k).toFixed(1)}" height="6" rx="3" fill="${design.palette.acc[0]}"/>`;
}
