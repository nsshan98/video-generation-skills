// Split-screen two-panel comic framing over the real place background
export const id = "split-screen";
export const block = "storyStage";
export function render({ design }) {
  const P = design.palette;
  return `<rect x="30" y="340" width="495" height="1060" rx="${Math.min(design.shape.radius, 36)}" fill="none" stroke="${P.acc[0]}" stroke-width="10"/>
    <rect x="555" y="340" width="495" height="1060" rx="${Math.min(design.shape.radius, 36)}" fill="none" stroke="${P.acc[1]}" stroke-width="10"/>
    <line x1="540" y1="280" x2="540" y2="1440" stroke="${P.ink}" stroke-width="6" stroke-dasharray="18 14" opacity="0.75"/>`;
}
