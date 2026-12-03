import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface MathFormulaOverlayProps {
  latex: string;
  label?: string;
  accentColor?: string;
  fontSize?: number;
}

/**
 * Crisp LaTeX math formula card powered by KaTeX, animated with Remotion springs.
 */
export const MathFormulaOverlay: React.FC<MathFormulaOverlayProps> = ({
  latex,
  label,
  accentColor = "#38bdf8",
  fontSize = 44,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const translateY = interpolate(progress, [0, 1], [24, 0]);

  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
      }),
    [latex]
  );

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        background: "rgba(15, 23, 42, 0.88)",
        border: `2px solid ${accentColor}`,
        borderRadius: 20,
        padding: "24px 36px",
        color: "#f8fafc",
        boxShadow: `0 16px 40px rgba(0, 0, 0, 0.45), 0 0 24px ${accentColor}33`,
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      {label ? (
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: accentColor,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{ fontSize }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
};
