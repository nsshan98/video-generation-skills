import { seg, bnMoney, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "radial-bars";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const cy = (design.composition.chart.cy || 960) + 20;
  const total = Math.max(1, data.total || 10000);
  const items = data.items || [];
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const rings = [
    { label: data.remainLabel || "বাকি", f: rem / total, r: 190, col: P.acc[0], k: seg(t, 0.5, 1.8) },
    ...items.slice(0, 2).map((it, i) => ({ label: it.label, f: Math.abs(it.value) / total, r: 135 - i * 50, col: P.acc[(i + 1) % 3], k: seg(t, 4.4 + i * 1.6, 5.6 + i * 1.6) })),
  ];
  return rings.map((rg) => {
    const C = 2 * Math.PI * rg.r;
    const len = Math.max(8, C * rg.f * rg.k);
    return `<circle cx="540" cy="${cy}" r="${rg.r}" fill="none" stroke="${P.surface}" stroke-width="32"/><circle cx="540" cy="${cy}" r="${rg.r}" fill="none" stroke="${rg.col}" stroke-width="32" stroke-linecap="round" stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 540 ${cy})"/>`;
  }).join("") + `<rect x="140" y="${cy + 212}" width="800" height="58" rx="12" fill="${P.bg}"/>` + svgText(540, cy + 250, `${data.remainLabel || "বাকি"}: ${bnMoney(rem)}`, fitFont(data.remainLabel || "বাকি", 34, 700), inkOn(P.bg), design.typography.bodyFont);
}
