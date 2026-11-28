import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface BentoCardItem {
  title: string;
  value?: string;
  delta?: string;
  badge?: string;
  icon?: string;
  accentColor?: string;
  chartPoints?: number[];
  span?: 1 | 2;
}

export interface BentoShowcaseConfig {
  title?: string;
  badge?: string;
  cards: BentoCardItem[];
  position?: { top?: number; width?: number };
}

interface BentoShowcaseProps {
  config?: BentoShowcaseConfig;
}

export const BentoShowcase: React.FC<BentoShowcaseProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.cards || config.cards.length === 0) return null;

  const isLandscape = width > height;
  const containerWidth = config.position?.width ?? (isLandscape ? 1120 : 940);
  const topPos = config.position?.top ?? (isLandscape ? 130 : 380);

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: "translateX(-50%)",
        width: containerWidth,
        zIndex: 32,
        fontFamily: "'Hind Siliguri', sans-serif",
        pointerEvents: "none",
      }}
    >
      {(config.badge || config.title) && (
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          {config.badge && (
            <span
              style={{
                display: "inline-block",
                backgroundColor: "rgba(56, 189, 248, 0.16)",
                border: "1.5px solid #38BDF8",
                color: "#38BDF8",
                borderRadius: 999,
                padding: "4px 18px",
                fontSize: 18,
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              {config.badge}
            </span>
          )}
          {config.title && (
            <div
              style={{
                color: "#F8FAFC",
                fontSize: isLandscape ? 36 : 40,
                fontWeight: 900,
                textShadow: "0 4px 14px rgba(0,0,0,0.55)",
              }}
            >
              {config.title}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isLandscape ? "repeat(3, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))",
          gap: 18,
        }}
      >
        {config.cards.map((card, idx) => {
          const delay = idx * 5;
          const enter = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          const accent = card.accentColor || "#22C55E";
          const lineProgress = interpolate(frame, [delay + 8, delay + 32], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          // Build mini sparkline SVG points if provided
          let sparkPoints = "";
          if (card.chartPoints && card.chartPoints.length > 1) {
            const maxVal = Math.max(...card.chartPoints);
            const minVal = Math.min(...card.chartPoints);
            const range = Math.max(1, maxVal - minVal);
            const visibleCount = Math.max(
              2,
              Math.ceil(card.chartPoints.length * lineProgress)
            );
            sparkPoints = card.chartPoints
              .slice(0, visibleCount)
              .map((val, pIdx) => {
                const x = (pIdx / (card.chartPoints!.length - 1)) * 240;
                const y = 52 - ((val - minVal) / range) * 42;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(" ");
          }

          return (
            <div
              key={idx}
              style={{
                gridColumn: card.span === 2 ? "span 2" : "span 1",
                backgroundColor: "rgba(15, 23, 42, 0.92)",
                border: `1.5px solid ${accent}55`,
                borderRadius: 24,
                padding: "24px 26px",
                boxShadow: `0 18px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.08)`,
                transform: `translateY(${(1 - enter) * 24}px) scale(${0.92 + enter * 0.08})`,
                opacity: enter,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ color: "#94A3B8", fontSize: 20, fontWeight: 700 }}>
                  {card.icon ? `${card.icon} ` : ""}{card.title}
                </span>
                {card.badge && (
                  <span
                    style={{
                      backgroundColor: `${accent}22`,
                      color: accent,
                      fontSize: 15,
                      fontWeight: 800,
                      padding: "3px 12px",
                      borderRadius: 999,
                    }}
                  >
                    {card.badge}
                  </span>
                )}
              </div>

              {(card.value || card.delta) && (
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, fontVariantNumeric: "tabular-nums" }}>
                  {card.value && (
                    <span style={{ color: "#F8FAFC", fontSize: 42, fontWeight: 900, lineHeight: 1.1 }}>
                      {card.value}
                    </span>
                  )}
                  {card.delta && (
                    <span style={{ color: accent, fontSize: 20, fontWeight: 800 }}>
                      {card.delta}
                    </span>
                  )}
                </div>
              )}

              {sparkPoints && (
                <svg width="100%" height="58" viewBox="0 0 240 58" preserveAspectRatio="none">
                  <polyline
                    fill="none"
                    stroke={accent}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPoints}
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
