import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface PollOption {
  label: string;
  percent: number;
  votes?: string;
  isWinner?: boolean;
}

export interface InteractivePollConfig {
  question: string;
  badge?: string;
  options: PollOption[];
  selectFrame?: number;
  accentColor?: string;
  position?: { top?: number; left?: number; width?: number };
}

interface InteractivePollCardProps {
  config?: InteractivePollConfig;
}

export const InteractivePollCard: React.FC<InteractivePollCardProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.options || config.options.length === 0) return null;

  const isLandscape = width > height;
  const accent = config.accentColor || "#22C55E";
  const selectFrame = config.selectFrame ?? Math.round(fps * 0.8);

  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const barProgress = interpolate(
    frame,
    [selectFrame, selectFrame + Math.round(fps * 0.8)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cardWidth = config.position?.width ?? (isLandscape ? 720 : 880);
  const topPos = config.position?.top ?? (isLandscape ? 180 : 500);

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: config.position?.left ?? "50%",
        transform: config.position?.left !== undefined
          ? `scale(${cardSpring})`
          : `translateX(-50%) scale(${cardSpring})`,
        width: cardWidth,
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        border: `2px solid rgba(148, 163, 184, 0.25)`,
        borderRadius: 28,
        padding: isLandscape ? "28px 34px" : "34px 36px",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72), 0 0 40px rgba(34, 197, 94, 0.14)",
        zIndex: 35,
        fontFamily: "'Hind Siliguri', sans-serif",
        pointerEvents: "none",
      }}
    >
      {config.badge && (
        <div
          style={{
            display: "inline-block",
            backgroundColor: `${accent}22`,
            border: `1.5px solid ${accent}`,
            color: accent,
            fontSize: 18,
            fontWeight: 800,
            padding: "4px 16px",
            borderRadius: 999,
            marginBottom: 14,
          }}
        >
          {config.badge}
        </div>
      )}

      <div
        style={{
          color: "#F8FAFC",
          fontSize: isLandscape ? 30 : 34,
          fontWeight: 800,
          lineHeight: 1.3,
          marginBottom: 24,
        }}
      >
        {config.question}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {config.options.map((opt, idx) => {
          const itemEnter = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 14, stiffness: 140 },
          });
          const isSelected = frame >= selectFrame && Boolean(opt.isWinner);
          const animatedPercent = Math.round(opt.percent * barProgress);
          const clickBounce =
            isSelected && frame < selectFrame + 12
              ? interpolate(frame - selectFrame, [0, 4, 12], [1, 0.97, 1.02], {
                  extrapolateRight: "clamp",
                })
              : isSelected
              ? 1.02
              : 1;

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 18,
                backgroundColor: isSelected ? "rgba(34, 197, 94, 0.14)" : "rgba(30, 41, 59, 0.85)",
                border: isSelected ? `2.5px solid ${accent}` : "1.5px solid rgba(148, 163, 184, 0.2)",
                padding: "16px 22px",
                transform: `scale(${itemEnter * clickBounce})`,
                opacity: itemEnter,
              }}
            >
              {/* Animated Progress Fill */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${opt.percent * barProgress}%`,
                  background: isSelected
                    ? `linear-gradient(90deg, ${accent}44, ${accent}22)`
                    : "rgba(148, 163, 184, 0.12)",
                  zIndex: 0,
                }}
              />

              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      border: `2px solid ${isSelected ? accent : "#64748B"}`,
                      backgroundColor: isSelected ? accent : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#0F172A",
                      fontWeight: 900,
                      fontSize: 15,
                      flexShrink: 0,
                    }}
                  >
                    {isSelected ? "✓" : ""}
                  </div>
                  <span
                    style={{
                      color: "#F8FAFC",
                      fontSize: isLandscape ? 23 : 26,
                      fontWeight: isSelected ? 800 : 600,
                    }}
                  >
                    {opt.label}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {opt.votes && frame >= selectFrame && (
                    <span style={{ color: "#94A3B8", fontSize: 18, fontWeight: 600 }}>
                      {opt.votes}
                    </span>
                  )}
                  <span
                    style={{
                      color: isSelected ? accent : "#CBD5E1",
                      fontSize: isLandscape ? 24 : 26,
                      fontWeight: 900,
                      minWidth: 64,
                      textAlign: "right",
                    }}
                  >
                    {animatedPercent}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
