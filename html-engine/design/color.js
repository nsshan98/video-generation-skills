// Deterministic colour math, WCAG contrast, and deuteranopia simulation

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return (
    "#" +
    [f(0), f(8), f(4)]
      .map((x) => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function luminance(hex) {
  const c = hexToRgb(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrastRatio(hexA, hexB) {
  const la = luminance(hexA);
  const lb = luminance(hexB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function mixHex(hexA, hexB, k) {
  const u = clamp(k, 0, 1);
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u
  );
}

export function inkOn(bgHex) {
  return contrastRatio(bgHex, "#ffffff") >= contrastRatio(bgHex, "#111111")
    ? "#ffffff"
    : "#111111";
}

// Viénot et al. (1999) deuteranopia simulation matrix in sRGB-linearized approximation
export function simulateDeuteranopia(hex) {
  const [r, g, b] = hexToRgb(hex);
  const dr = 0.625 * r + 0.375 * g;
  const dg = 0.7 * r + 0.3 * g;
  const db = 0.3 * g + 0.7 * b;
  return rgbToHex(dr, dg, db);
}

// Perceptual distance under deuteranopia (weighted sRGB Euclidean 0..441)
export function deuteranopiaDistance(hexA, hexB) {
  const a = hexToRgb(simulateDeuteranopia(hexA));
  const b = hexToRgb(simulateDeuteranopia(hexB));
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db) / 2.1;
}
