import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export type MorphStage = "pill" | "card" | "panel";

export interface ContinuousMorphStageItem {
  frame?: number;
  atFrame?: number;
  shape?: MorphStage;
  title?: string;
  subtitle?: string;
  icon?: string;
  badge?: string;
  accentColor?: string;
  metric?: string;
}

export interface ContinuousMorphConfig {
  stage?: MorphStage;
  stages?: ContinuousMorphStageItem[];
  transitionFrame?: number;
  pillWidth?: number;
  cardWidth?: number;
  panelWidth?: number;
  accentColor?: string;
  bpm?: number;
}

interface ContinuousMorphContainerProps {
  config?: ContinuousMorphConfig;
  children?: React.ReactNode;
}

export const ContinuousMorphContainer: React.FC<ContinuousMorphContainerProps> = ({
  config,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  if (!config) return <>{children}</>;

  // Resolve active stage if stages array is provided
  let activeStageConfig: ContinuousMorphStageItem | null = null;
  let activeShape: MorphStage = config.stage || "card";
  let stageTransitionFrame = config.transitionFrame ?? 0;

  if (config.stages && config.stages.length > 0) {
    for (const st of config.stages) {
      const f = st.atFrame ?? st.frame ?? 0;
      if (frame >= f) {
        activeStageConfig = st;
        activeShape = st.shape || "card";
        stageTransitionFrame = f;
      }
    }
    if (!activeStageConfig) {
      activeStageConfig = config.stages[0];
      activeShape = config.stages[0].shape || "pill";
      stageTransitionFrame = config.stages[0].atFrame ?? config.stages[0].frame ?? 0;
    }
  }

  const localFrame = Math.max(0, frame - stageTransitionFrame);

  const morphSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const accent = activeStageConfig?.accentColor || config.accentColor || "#38bdf8";

  // Target metrics per stage
  let targetWidth = 680;
  let targetHeight = 440;
  let targetRadius = 24;
  let targetPadding = 28;

  switch (activeShape) {
    case "pill":
      targetWidth = config.pillWidth || 420;
      targetHeight = 72;
      targetRadius = 36;
      targetPadding = 14;
      break;
    case "panel":
      targetWidth = config.panelWidth || Math.min(940, width - 80);
      targetHeight = 680;
      targetRadius = 20;
      targetPadding = 32;
      break;
    case "card":
    default:
      targetWidth = config.cardWidth || Math.min(820, width - 120);
      targetHeight = 460;
      targetRadius = 28;
      targetPadding = 28;
      break;
  }

  // Smooth interpolation
  const currentWidth = interpolate(morphSpring, [0, 1], [targetWidth * 0.94, targetWidth]);
  const currentHeight = interpolate(morphSpring, [0, 1], [targetHeight * 0.94, targetHeight]);
  const currentRadius = interpolate(morphSpring, [0, 1], [targetRadius * 1.15, targetRadius]);

  const renderBuiltinContent = () => {
    if (!activeStageConfig) return null;
    const { title, subtitle, metric, badge } = activeStageConfig;

    if (activeShape === "pill") {
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "0 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>⚡</span>
            <span style={{ color: "#ffffff", fontSize: 20, fontWeight: 700 }}>{title || "Action Stage"}</span>
          </div>
          {metric && (
            <div style={{ backgroundColor: `${accent}25`, border: `1px solid ${accent}`, borderRadius: 16, padding: "4px 12px", color: accent, fontSize: 16, fontWeight: 800 }}>
              {metric}
            </div>
          )}
        </div>
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "inline-block", backgroundColor: `${accent}20`, border: `1px solid ${accent}`, borderRadius: 8, padding: "4px 10px", color: accent, fontSize: 13, fontWeight: 800, textTransform: "uppercase" }}>
            {badge || activeShape.toUpperCase()}
          </div>
          {metric && (
            <div style={{ color: "#22c55e", fontSize: 22, fontWeight: 900 }}>
              {metric}
            </div>
          )}
        </div>
        {title && (
          <div style={{ color: "#ffffff", fontSize: activeShape === "panel" ? 28 : 24, fontWeight: 800 }}>
            {title}
          </div>
        )}
        {subtitle && (
          <div style={{ color: "rgba(255, 255, 255, 0.7)", fontSize: 18, lineHeight: 1.5 }}>
            {subtitle}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: `${currentWidth}px`,
        minHeight: `${currentHeight}px`,
        borderRadius: `${currentRadius}px`,
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        border: `2px solid ${accent}50`,
        boxShadow: `0 20px 50px rgba(0, 0, 0, 0.8), 0 0 25px ${accent}25`,
        padding: `${targetPadding}px`,
        backdropFilter: "blur(14px)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: activeShape === "pill" ? "center" : "flex-start",
        alignItems: activeShape === "pill" ? "center" : "stretch",
        transition: "border-color 0.3s ease",
      }}
    >
      {children || renderBuiltinContent()}
    </div>
  );
};
