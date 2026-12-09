// Motif-inspired Product UI: layered floating notification/card stack
import { seg, svgText } from "../renderers/helpers.js";
export const id = "motif-notif-stack";
export const block = "device";
export function render({ t, data, design }) {
  const k = seg(t, 0, 0.7);
  const P = design.palette;
  return `<g opacity="${k.toFixed(2)}">
    <rect x="240" y="320" width="600" height="1180" rx="48" fill="${P.bg}" stroke="${P.acc[2]}" stroke-width="4" opacity="0.5"/>
    <rect x="210" y="290" width="660" height="1210" rx="54" fill="${P.surface}" stroke="${P.acc[0]}" stroke-width="8"/>
    ${svgText(540, 365, data.brand || "App", 38, P.ink, design.typography.displayFont)}
  </g>`;
}
