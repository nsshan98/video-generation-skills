// Graphic-novel / comic panel framing over the real place background
export const id = "comic-panels";
export const block = "storyStage";
export function render({ design }) {
  const P = design.palette;
  return `<rect x="44" y="200" width="992" height="1210" rx="14" fill="none" stroke="${P.ink}" stroke-width="12"/>
    <rect x="64" y="220" width="952" height="1170" rx="8" fill="none" stroke="${P.acc[0]}" stroke-width="5"/>`;
}
