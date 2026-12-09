// Elevated card frame over the real place background
export const id = "card-theatre";
export const block = "storyStage";
export function render({ design }) {
  const P = design.palette;
  const rx = Math.max(24, Math.min(48, design.shape.radius));
  return `<rect x="46" y="180" width="988" height="1250" rx="${rx}" fill="none" stroke="${P.acc[0]}" stroke-width="12"/>
    <rect x="60" y="194" width="960" height="1222" rx="${Math.max(12, rx - 10)}" fill="none" stroke="${P.ink}" stroke-width="3" opacity="0.5"/>`;
}
