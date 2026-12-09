// Motif-inspired Product UI: Bento multi-card dashboard frame
import { seg, svgText } from "../renderers/helpers.js";
export const id = "motif-bento-ui";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  const P = design.palette;
  return `<g opacity="${k.toFixed(2)}">
    <rect x="200" y="270" width="680" height="1250" rx="44" fill="${P.surface}" stroke="${P.acc[0]}" stroke-width="6"/>
    <rect x="230" y="300" width="620" height="84" rx="22" fill="${P.bg}" stroke="${P.acc[1]}" stroke-width="2"/>
    ${svgText(540, 355, data.brand || "App", 36, P.acc[0], design.typography.displayFont)}
  </g>`;
}
