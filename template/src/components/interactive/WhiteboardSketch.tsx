import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import rough from "roughjs";

export interface WhiteboardBlock {
  title: string;
  subtitle?: string;
  badge?: string;
  color?: string;
  highlight?: boolean;
}

export interface WhiteboardSketchConfig {
  title: string;
  subtitle?: string;
  theme?: "paper" | "chalkboard" | "dark_blueprint";
  underlineColor?: string;
  blocks: WhiteboardBlock[];
  showArrows?: boolean;
  position?: { top?: number; width?: number };
}

interface WhiteboardSketchProps {
  config?: WhiteboardSketchConfig;
}

export const WhiteboardSketch: React.FC<WhiteboardSketchProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const isLandscape = width > height;
  const blocks = config?.blocks || [];
  const cardW = config?.position?.width ?? (isLandscape ? 1120 : 940);
  const topPos = config?.position?.top ?? (isLandscape ? 120 : 370);
  const theme = config?.theme || "paper";

  const palette =
    theme === "chalkboard"
      ? {
          bg: "#14281D",
          border: "#345944",
          text: "#F8FAFC",
          sub: "#CBD5E1",
          stroke: "#F8FAFC",
          boxFill: "rgba(255,255,255,0.06)",
          underline: config?.underlineColor || "#FACC15",
        }
      : theme === "dark_blueprint"
      ? {
          bg: "#0B162C",
          border: "#1E3A8A",
          text: "#F8FAFC",
          sub: "#93C5FD",
          stroke: "#38BDF8",
          boxFill: "rgba(56, 189, 248, 0.08)",
          underline: config?.underlineColor || "#22C55E",
        }
      : {
          bg: "#FDFBF5",
          border: "#CBD5E1",
          text: "#0F172A",
          sub: "#475569",
          stroke: "#1E293B",
          boxFill: "rgba(241, 245, 249, 0.9)",
          underline: config?.underlineColor || "#EF4444",
        };

  // Precompute deterministic Rough.js SVG paths once per config
  const generatedPaths = useMemo(() => {
    const gen = rough.generator({ options: { seed: 42 } });
    const underlineDrawable = gen.line(80, 10, cardW - 140, 10, {
      stroke: palette.underline,
      strokeWidth: 4.5,
      roughness: 1.8,
      bowing: 1.5,
    });
    const underlinePaths = gen.toPaths(underlineDrawable);

    const boxW = isLandscape ? 310 : 780;
    const boxH = isLandscape ? 190 : 122;
    const boxPaths = blocks.map((b, idx) => {
      const drawable = gen.rectangle(4, 4, boxW - 8, boxH - 8, {
        stroke: b.color || palette.stroke,
        strokeWidth: b.highlight ? 3.5 : 2.4,
        roughness: 1.4,
        fill: b.highlight ? `${b.color || palette.underline}18` : palette.boxFill,
        fillStyle: "solid",
        seed: 100 + idx * 17,
      });
      return gen.toPaths(drawable);
    });

    const arrowDrawable = gen.line(0, 14, isLandscape ? 48 : 0, isLandscape ? 14 : 36, {
      stroke: palette.underline,
      strokeWidth: 3,
      roughness: 1.2,
    });
    const arrowPaths = gen.toPaths(arrowDrawable);

    return { underlinePaths, boxPaths, arrowPaths, boxW, boxH };
  }, [cardW, blocks.length, isLandscape, theme, palette.underline, palette.stroke, palette.boxFill]);

  if (!config || blocks.length === 0) return null;

  const boardEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const underlineProg = interpolate(frame, [4, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: `translateX(-50%) scale(${0.92 + boardEnter * 0.08})`,
        opacity: boardEnter,
        width: cardW,
        backgroundColor: palette.bg,
        backgroundImage:
          theme === "dark_blueprint"
            ? "linear-gradient(rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.08) 1px, transparent 1px)"
            : "radial-gradient(rgba(100,116,139,0.14) 1px, transparent 1px)",
        backgroundSize: theme === "dark_blueprint" ? "32px 32px" : "24px 24px",
        border: `2.5px solid ${palette.border}`,
        borderRadius: 28,
        padding: isLandscape ? "28px 34px 36px" : "30px 36px 38px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        zIndex: 34,
        fontFamily: "'Hind Siliguri', sans-serif",
        pointerEvents: "none",
      }}
    >
      {/* Header + Sketchy Red/Accent Underline */}
      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <div
          style={{
            color: palette.text,
            fontSize: isLandscape ? 36 : 40,
            fontWeight: 900,
            lineHeight: 1.2,
          }}
        >
          {config.title}
        </div>
        {config.subtitle && (
          <div style={{ color: palette.sub, fontSize: 22, fontWeight: 600, marginTop: 4 }}>
            {config.subtitle}
          </div>
        )}
        <svg width={cardW - 72} height="20" viewBox={`0 0 ${cardW - 72} 20`} style={{ display: "block", margin: "4px auto 0" }}>
          {generatedPaths.underlinePaths.map((p, idx) => {
            const evo = evolvePath(underlineProg, p.d);
            return (
              <path
                key={idx}
                d={p.d}
                stroke={p.stroke}
                strokeWidth={p.strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={evo.strokeDasharray}
                strokeDashoffset={evo.strokeDashoffset}
              />
            );
          })}
        </svg>
      </div>

      {/* Sketchy Blocks Flow */}
      <div
        style={{
          display: "flex",
          flexDirection: isLandscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        {blocks.map((block, idx) => {
          const startF = 10 + idx * 12;
          const drawProg = interpolate(frame, [startF, startF + 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const textOp = interpolate(frame, [startF + 6, startF + 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const paths = generatedPaths.boxPaths[idx] || [];

          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  position: "relative",
                  width: generatedPaths.boxW,
                  height: generatedPaths.boxH,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: "16px 24px",
                  boxSizing: "border-box",
                }}
              >
                <svg
                  width={generatedPaths.boxW}
                  height={generatedPaths.boxH}
                  viewBox={`0 0 ${generatedPaths.boxW} ${generatedPaths.boxH}`}
                  style={{ position: "absolute", inset: 0 }}
                >
                  {paths.map((p, pIdx) => {
                    if (p.fill && p.fill !== "none") {
                      return (
                        <path
                          key={pIdx}
                          d={p.d}
                          fill={p.fill}
                          opacity={drawProg}
                        />
                      );
                    }
                    const evo = evolvePath(drawProg, p.d);
                    return (
                      <path
                        key={pIdx}
                        d={p.d}
                        stroke={p.stroke}
                        strokeWidth={p.strokeWidth}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={evo.strokeDasharray}
                        strokeDashoffset={evo.strokeDashoffset}
                      />
                    );
                  })}
                </svg>

                <div style={{ position: "relative", zIndex: 1, opacity: textOp }}>
                  {block.badge && (
                    <span
                      style={{
                        display: "inline-block",
                        backgroundColor: block.color || palette.underline,
                        color: "#FFFFFF",
                        fontSize: 15,
                        fontWeight: 800,
                        padding: "2px 10px",
                        borderRadius: 6,
                        marginBottom: 6,
                      }}
                    >
                      {block.badge}
                    </span>
                  )}
                  <div
                    style={{
                      color: palette.text,
                      fontSize: isLandscape ? 25 : 28,
                      fontWeight: 800,
                      lineHeight: 1.25,
                    }}
                  >
                    {block.title}
                  </div>
                  {block.subtitle && (
                    <div
                      style={{
                        color: palette.sub,
                        fontSize: isLandscape ? 18 : 20,
                        fontWeight: 600,
                        marginTop: 4,
                      }}
                    >
                      {block.subtitle}
                    </div>
                  )}
                </div>
              </div>

              {/* Sketchy Connector Arrow */}
              {config.showArrows !== false && idx < blocks.length - 1 && (
                <svg
                  width={isLandscape ? 52 : 28}
                  height={isLandscape ? 28 : 40}
                  viewBox={isLandscape ? "0 0 52 28" : "0 0 28 40"}
                >
                  {generatedPaths.arrowPaths.map((p, aIdx) => {
                    const arrowProg = interpolate(frame, [startF + 10, startF + 20], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
                    const evo = evolvePath(arrowProg, p.d);
                    return (
                      <path
                        key={aIdx}
                        d={p.d}
                        transform={isLandscape ? undefined : "translate(14, 0)"}
                        stroke={p.stroke}
                        strokeWidth={p.strokeWidth}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={evo.strokeDasharray}
                        strokeDashoffset={evo.strokeDashoffset}
                      />
                    );
                  })}
                </svg>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
