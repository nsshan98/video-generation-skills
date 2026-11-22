import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface StickyHookBannerConfig {
  hook: string;
  category?: string;
  badge?: string;
  variant?: "navy_gold" | "crimson_white" | "glass_dark";
  top?: number;
  delayFrames?: number;
  durationFrames?: number;
}

export interface StickyHookBannerProps {
  config: StickyHookBannerConfig;
  frame?: number;
}

export const StickyHookBanner: React.FC<StickyHookBannerProps> = ({
  config,
  frame: propFrame,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;

  const animFrame = propFrame !== undefined ? propFrame : currentFrame;
  const delay = config.delayFrames ?? 0;
  const duration = config.durationFrames ?? 99999;

  if (animFrame < delay || animFrame >= delay + duration) {
    return null;
  }

  const localFrame = animFrame - delay;

  // Slide down entrance (8 frames)
  const slideProgress = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(slideProgress, [0, 1], [-40, 0]);
  const opacity = slideProgress;

  const variant = config.variant ?? "navy_gold";

  // Visual theming
  const getThemeStyles = () => {
    switch (variant) {
      case "crimson_white":
        return {
          bg: "rgba(127, 29, 29, 0.95)",
          border: "#ef4444",
          badgeBg: "#fecaca",
          badgeColor: "#991b1b",
          textColor: "#ffffff",
          highlightColor: "#fef08a",
          glow: "0 10px 30px rgba(185, 28, 28, 0.4)",
        };
      case "glass_dark":
        return {
          bg: "rgba(15, 23, 42, 0.92)",
          border: "rgba(255, 255, 255, 0.2)",
          badgeBg: "rgba(255, 255, 255, 0.15)",
          badgeColor: "#38bdf8",
          textColor: "#f8fafc",
          highlightColor: "#38bdf8",
          glow: "0 10px 30px rgba(0, 0, 0, 0.6)",
        };
      case "navy_gold":
      default:
        return {
          bg: "rgba(15, 23, 42, 0.96)",
          border: "#eab308",
          badgeBg: "#eab308",
          badgeColor: "#0f172a",
          textColor: "#f8fafc",
          highlightColor: "#facc15",
          glow: "0 10px 30px rgba(234, 179, 8, 0.35)",
        };
    }
  };

  const theme = getThemeStyles();
  const topPosition = config.top !== undefined ? config.top : isLandscape ? 36 : 110;

  return (
    <div
      style={{
        position: "absolute",
        top: topPosition,
        left: "50%",
        transform: `translateX(-50%) translateY(${translateY}px)`,
        opacity,
        zIndex: 52,
        width: "92%",
        maxWidth: isLandscape ? 920 : 860,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: theme.bg,
          backdropFilter: "blur(20px)",
          border: `2px solid ${theme.border}`,
          borderRadius: 20,
          padding: isLandscape ? "10px 24px" : "16px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: `${theme.glow}, 0 16px 36px rgba(0, 0, 0, 0.65)`,
          gap: 16,
        }}
      >
        {/* Left: Category / Badge Pill */}
        {(config.badge || config.category) && (
          <div
            style={{
              backgroundColor: theme.badgeBg,
              color: theme.badgeColor,
              fontFamily: "'Hind Siliguri', sans-serif",
              fontSize: isLandscape ? 15 : 18,
              fontWeight: 900,
              padding: "4px 14px",
              borderRadius: 12,
              letterSpacing: 0.8,
              flexShrink: 0,
              textTransform: "uppercase",
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            }}
          >
            {config.badge ? `★ ${config.badge} ★` : config.category}
          </div>
        )}

        {/* Center/Right: The Persistent Hook */}
        <div
          style={{
            flex: 1,
            textAlign: config.badge || config.category ? "right" : "center",
            fontFamily: "'Hind Siliguri', sans-serif",
            fontSize: isLandscape ? 26 : 30,
            fontWeight: 900,
            color: theme.textColor,
            lineHeight: 1.3,
            textShadow: "0 2px 6px rgba(0,0,0,0.8)",
          }}
        >
          {config.hook}
        </div>
      </div>
    </div>
  );
};
