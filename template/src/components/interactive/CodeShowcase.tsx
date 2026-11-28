import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface CodeShowcaseConfig {
  title?: string;
  language?: string;
  code: string | string[];
  highlightLines?: number[]; // 1-indexed
  addedLines?: number[];     // 1-indexed
  removedLines?: number[];   // 1-indexed
  typewriter?: boolean;
  position?: { top?: number; width?: number };
}

interface CodeShowcaseProps {
  config?: CodeShowcaseConfig;
}

export const CodeShowcase: React.FC<CodeShowcaseProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.code) return null;

  const isLandscape = width > height;
  const lines = Array.isArray(config.code) ? config.code : config.code.split("\n");
  const cardWidth = config.position?.width ?? (isLandscape ? 1040 : 940);
  const topPos = config.position?.top ?? (isLandscape ? 150 : 420);

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const totalChars = lines.join("\n").length;
  const typedChars = config.typewriter
    ? Math.floor(
        interpolate(frame, [4, Math.max(20, Math.min(90, totalChars * 0.45))], [0, totalChars], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      )
    : totalChars;

  let charCursor = 0;

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: `translateX(-50%) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        width: cardWidth,
        backgroundColor: "#0B1120",
        border: "2px solid #334155",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: "0 28px 65px rgba(0, 0, 0, 0.8)",
        zIndex: 33,
        pointerEvents: "none",
      }}
    >
      {/* Window Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 22px",
          backgroundColor: "#111827",
          borderBottom: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#EF4444" }} />
          <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
          <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: "#22C55E" }} />
          {config.title && (
            <span
              style={{
                marginLeft: 12,
                color: "#CBD5E1",
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              {config.title}
            </span>
          )}
        </div>

        {config.language && (
          <span
            style={{
              backgroundColor: "rgba(56, 189, 248, 0.16)",
              border: "1px solid #38BDF8",
              color: "#38BDF8",
              fontSize: 14,
              fontWeight: 800,
              padding: "3px 12px",
              borderRadius: 8,
              textTransform: "uppercase",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {config.language}
          </span>
        )}
      </div>

      {/* Code Lines */}
      <div
        style={{
          padding: "20px 24px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: isLandscape ? 21 : 23,
          lineHeight: 1.6,
        }}
      >
        {lines.map((line, idx) => {
          const lineNum = idx + 1;
          const isAdded = config.addedLines?.includes(lineNum);
          const isRemoved = config.removedLines?.includes(lineNum);
          const isHighlighted = config.highlightLines?.includes(lineNum);

          const remaining = Math.max(0, typedChars - charCursor);
          const visibleText = line.slice(0, remaining);
          charCursor += line.length + 1;

          const bg = isAdded
            ? "rgba(34, 197, 94, 0.15)"
            : isRemoved
            ? "rgba(239, 68, 68, 0.15)"
            : isHighlighted
            ? "rgba(56, 189, 248, 0.14)"
            : "transparent";

          const borderLeft = isAdded
            ? "4px solid #22C55E"
            : isRemoved
            ? "4px solid #EF4444"
            : isHighlighted
            ? "4px solid #38BDF8"
            : "4px solid transparent";

          return (
            <div
              key={lineNum}
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: bg,
                borderLeft,
                padding: "2px 12px",
                borderRadius: 6,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              <span
                style={{
                  color: "#475569",
                  width: 42,
                  flexShrink: 0,
                  userSelect: "none",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {isAdded ? "+" : isRemoved ? "-" : lineNum}
              </span>
              <span
                style={{
                  color: isAdded
                    ? "#86EFAC"
                    : isRemoved
                    ? "#FCA5A5"
                    : isHighlighted
                    ? "#F8FAFC"
                    : "#E2E8F0",
                  fontWeight: isHighlighted ? 700 : 500,
                }}
              >
                {visibleText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
