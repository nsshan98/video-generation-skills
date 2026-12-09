// Dramatic spotlight cone overlay over the real place background
export const id = "silhouette-theatre";
export const block = "storyStage";
export function render({ t, design }) {
  const P = design.palette;
  const sway = Math.sin(t * 0.8) * 35;
  return `<rect x="0" y="0" width="1080" height="1920" fill="${P.bg}" fill-opacity="0.22"/>
    <polygon points="${(540 + sway).toFixed(1)},0 120,1450 960,1450" fill="${P.acc[0]}" opacity="0.18"/>
    <ellipse cx="540" cy="1420" rx="440" ry="60" fill="${P.acc[0]}" opacity="0.22"/>`;
}
