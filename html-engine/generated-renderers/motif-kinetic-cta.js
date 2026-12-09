// Motif-inspired Product UI CTA: glowing pulse ring + chevron arrow pill
import { seg, backOut, inkOn, fitFont, svgText } from "../renderers/helpers.js";
export const id = "motif-kinetic-cta";
export const block = "cta";
export function render({ t, data, design }) {
  const start = data.start || 0;
  const k = seg(t, start, start + 0.45);
  const sc = 0.9 + 0.1 * backOut(k);
  const pulse = 1 + 0.04 * Math.sin((t - start) * 6);
  const col = design.palette.acc[0];
  return `<g opacity="${k > 0.05 ? 1 : 0}" transform="translate(540 1520) scale(${sc.toFixed(3)}) translate(-540 -1520)">
    <rect x="130" y="1452" width="820" height="136" rx="68" fill="none" stroke="${col}" stroke-width="4" opacity="${(0.45 * pulse).toFixed(2)}"/>
    <rect x="148" y="1464" width="784" height="112" rx="56" fill="${col}"/>
    ${svgText(510, 1536, `${data.text} →`, fitFont(data.text + " →", 42, 680), inkOn(col), design.typography.displayFont)}
  </g>`;
}
