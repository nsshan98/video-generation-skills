// Clean editorial arch framing over the real place background
export const id = "minimal-editorial";
export const block = "storyStage";
export function render({ design }) {
  const P = design.palette;
  return `<rect x="90" y="210" width="900" height="1200" rx="450" fill="none" stroke="${P.acc[1]}" stroke-width="8"/>
    <line x1="90" y1="1380" x2="990" y2="1380" stroke="${P.acc[0]}" stroke-width="8" stroke-linecap="round"/>`;
}
