import { seg, bnMoney, inkOn, fitFont, svgText } from "../helpers.js";
export const id = "ladder";
export const block = "dataReveal";
export function render({ t, data, design }) {
  const P = design.palette;
  const sh = design.shape;
  const cy = design.composition.chart.cy || 960;
  const items = data.items || [];
  const total = Math.max(1, data.total || 10000);
  const sumDed = items.reduce((a, b) => a + Math.abs(b.value), 0);
  const rem = Math.max(0, total - sumDed);
  const rows = [
    { label: data.remainLabel || "আসল বাকি", val: rem, col: P.acc[0], show: 1 },
    ...items.map((it, i) => ({ label: it.label, val: -Math.abs(it.value), col: P.acc[(i + 1) % 3], show: seg(t, 4.4 + i * 1.6, 5.2 + i * 1.6) })),
  ];
  return rows.map((r, i) => {
    const y = cy - 160 + i * 124;
    const w = 780 - i * 80;
    const x = 540 - w / 2;
    return `<g opacity="${r.show > 0.05 ? 1 : 0}"><rect x="${x}" y="${y}" width="${w}" height="96" rx="${Math.min(sh.radius, 30)}" fill="${r.col}" stroke="${P.ink}" stroke-width="${sh.strokeWidth}"/>${svgText(x + 36, y + 58, r.label, fitFont(r.label, 32, w * 0.55), inkOn(r.col), design.typography.bodyFont, "start")}${svgText(x + w - 36, y + 58, bnMoney(r.val), 34, inkOn(r.col), design.typography.displayFont, "end")}</g>`;
  }).join("");
}
