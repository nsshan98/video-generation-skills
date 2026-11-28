import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Circle, Star } from "@remotion/shapes";

export interface InteractiveMapPinConfig {
  title?: string;
  fromLabel: string;
  toLabel: string;
  distanceLabel?: string;
  etaLabel?: string;
  accentColor?: string;
  routeStyle?: "curved" | "straight";
  position?: { top?: number; width?: number };
}

interface InteractiveMapPinProps {
  config?: InteractiveMapPinConfig;
}

export const InteractiveMapPin: React.FC<InteractiveMapPinProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.fromLabel || !config.toLabel) return null;

  const isLandscape = width > height;
  const accent = config.accentColor || "#22C55E";
  const cardW = config.position?.width ?? (isLandscape ? 860 : 880);
  const topPos = config.position?.top ?? (isLandscape ? 160 : 440);

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const routeProgress = interpolate(frame, [10, Math.round(fps * 1.6)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pulse = 1 + Math.sin(frame * 0.18) * 0.16;

  // SVG coordinate system: 760 x 260
  const startX = 110;
  const startY = 175;
  const endX = 650;
  const endY = 85;
  const ctrlX = 380;
  const ctrlY = config.routeStyle === "straight" ? 130 : 28;

  // Quadratic Bezier point along route
  const t = routeProgress;
  const dotX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX;
  const dotY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * ctrlY + t * t * endY;
  const pathLength = 640;

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: `translateX(-50%) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        width: cardW,
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        border: `2px solid ${accent}55`,
        borderRadius: 28,
        padding: "24px 28px",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.72)",
        zIndex: 34,
        fontFamily: "'Hind Siliguri', sans-serif",
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ color: "#F8FAFC", fontSize: 28, fontWeight: 900 }}>
          {config.title || "লাইভ রুট ট্র্যাকিং"}
        </span>
        {(config.distanceLabel || config.etaLabel) && (
          <div style={{ display: "flex", gap: 10 }}>
            {config.distanceLabel && (
              <span
                style={{
                  backgroundColor: "rgba(56, 189, 248, 0.16)",
                  border: "1px solid #38BDF8",
                  color: "#38BDF8",
                  borderRadius: 999,
                  padding: "4px 14px",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                {config.distanceLabel}
              </span>
            )}
            {config.etaLabel && (
              <span
                style={{
                  backgroundColor: `${accent}22`,
                  border: `1px solid ${accent}`,
                  color: accent,
                  borderRadius: 999,
                  padding: "4px 14px",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                {config.etaLabel}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Vector Map Grid + Route */}
      <div
        style={{
          position: "relative",
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: "#090F1D",
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          border: "1px solid rgba(148, 163, 184, 0.18)",
        }}
      >
        <svg width="100%" height="260" viewBox="0 0 760 260" style={{ display: "block" }}>
          {/* Guide Track */}
          <path
            d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
            fill="none"
            stroke="rgba(148, 163, 184, 0.25)"
            strokeWidth={5}
            strokeDasharray="10 10"
          />

          {/* Animated Progress Path */}
          <path
            d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
            fill="none"
            stroke={accent}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={pathLength * (1 - routeProgress)}
          />

          {/* Origin Marker */}
          <g transform={`translate(${startX - 14}, ${startY - 14})`}>
            <Circle radius={14} fill="#38BDF8" stroke="#0F172A" strokeWidth={4} />
          </g>

          {/* Destination Marker */}
          <g transform={`translate(${endX - 18}, ${endY - 18}) scale(${routeProgress > 0.95 ? pulse : 1})`}>
            <Star points={5} innerRadius={9} outerRadius={18} fill={accent} stroke="#0F172A" strokeWidth={3} />
          </g>

          {/* Moving Traveler Orb */}
          <circle cx={dotX} cy={dotY} r={10} fill="#FFFFFF" stroke={accent} strokeWidth={4} />
        </svg>

        {/* Origin & Destination Labels */}
        <div
          style={{
            position: "absolute",
            left: 36,
            bottom: 18,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: "1.5px solid #38BDF8",
            color: "#F8FAFC",
            padding: "4px 14px",
            borderRadius: 12,
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          📍 {config.fromLabel}
        </div>
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 18,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: `1.5px solid ${accent}`,
            color: "#F8FAFC",
            padding: "4px 14px",
            borderRadius: 12,
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          🏁 {config.toLabel}
        </div>
      </div>
    </div>
  );
};
