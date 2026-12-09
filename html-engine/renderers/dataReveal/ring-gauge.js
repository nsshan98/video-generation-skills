import { seg } from "../helpers.js";
export const id = "ring-gauge";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const cfg = design.blocks.dataReveal;
  const R = 185;
  const C2 = 2 * Math.PI * R;
  const span = cfg.semi ? C2 / 2 : C2;
  const startAng = cfg.semi ? 180 : cfg.startAngle || 0;
  const th = cfg.thickness || 40;
  const cy = (design.composition.chart.cy || 960) + (cfg.semi ? 60 : 0);
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const f1 = Math.abs(items[0]?.value || 0) / total;
  const f2 = Math.abs(items[1]?.value || 0) / total;
  const fr = Math.max(0.05, 1 - f1 - f2);
  const dr = seg(t, 0.5, 1.8);
  const e1 = seg(t, 4.8, 6.0);
  const e2 = seg(t, 6.8, 8.0);
  const arc = (f, c, s0, k, w) => {
    const len = span * f * dr * (1 - k);
    return len < 1 ? "" : `<circle cx="540" cy="${cy}" r="${R}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${len.toFixed(1)} ${C2.toFixed(1)}" transform="rotate(${(startAng + (cfg.semi ? 180 : 360) * s0).toFixed(1)} 540 ${cy})"/>`;
  };
  return `<circle cx="540" cy="${cy}" r="${R}" fill="none" stroke="${P.surface}" stroke-width="${th}" stroke-dasharray="${span.toFixed(1)} ${C2.toFixed(1)}" transform="rotate(${startAng} 540 ${cy})"/>` +
    arc(f1, P.acc[1], 0, e1, th) +
    arc(f2, P.acc[2], f1, e2, th) +
    arc(fr, P.acc[0], f1 + f2, 0, th * 1.15);
}
