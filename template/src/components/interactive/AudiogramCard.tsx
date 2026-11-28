import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioVisualizer } from "./AudioVisualizer";
import { DynamicCharacter } from "../characters";

export interface AudiogramCardConfig {
  showTitle?: string;
  episodeBadge?: string;
  quote: string;
  speakerName?: string;
  speakerCharacter?: string;
  audioSrc?: string;
  accentColor?: string;
  position?: { top?: number; width?: number };
}

interface AudiogramCardProps {
  config?: AudiogramCardConfig;
}

/**
 * Podcast & Quote Audiogram Card (inspired by remotion-dev/template-audiogram).
 * Combines speaker avatar (DiceBear or procedural preset), quote, and real audio bars.
 */
export const AudiogramCard: React.FC<AudiogramCardProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.quote) return null;

  const isLandscape = width > height;
  const accent = config.accentColor || "#22C55E";
  const cardW = config.position?.width ?? (isLandscape ? 1040 : 900);
  const topPos = config.position?.top ?? (isLandscape ? 150 : 420);

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: `translateX(-50%) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        width: cardW,
        background: "linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.94))",
        border: `2px solid ${accent}66`,
        borderRadius: 32,
        padding: config.audioSrc ? "32px 36px 130px" : "32px 36px 36px",
        boxShadow: `0 28px 65px rgba(0, 0, 0, 0.78), 0 0 40px ${accent}22`,
        zIndex: 34,
        fontFamily: "'Hind Siliguri', sans-serif",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Top Show Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 24 }}>
        {config.speakerCharacter && (
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: "50%",
              overflow: "hidden",
              border: `3px solid ${accent}`,
              backgroundColor: "#0B1120",
              flexShrink: 0,
              display: "flex",
              alignItems: config.speakerCharacter.startsWith("dicebear:") ? "center" : "flex-start",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                transform: config.speakerCharacter.startsWith("dicebear:") ? undefined : "translateY(-40px)",
              }}
            >
              <DynamicCharacter
                character={
                  config.speakerCharacter.startsWith("dicebear:")
                    ? config.speakerCharacter
                    : config.speakerCharacter
                }
                overrides={
                  config.speakerCharacter.startsWith("dicebear:")
                    ? { displayName: "" }
                    : undefined
                }
                pose="talking"
                scale={config.speakerCharacter.startsWith("dicebear:") ? 0.43 : 0.72}
                isSpeaking={true}
              />
            </div>
          </div>
        )}
        <div>
          {config.episodeBadge && (
            <span
              style={{
                display: "inline-block",
                backgroundColor: `${accent}22`,
                border: `1.5px solid ${accent}`,
                color: accent,
                borderRadius: 999,
                padding: "3px 14px",
                fontSize: 16,
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              🎙 {config.episodeBadge}
            </span>
          )}
          {config.showTitle && (
            <div style={{ color: "#94A3B8", fontSize: 22, fontWeight: 700 }}>
              {config.showTitle}
            </div>
          )}
          {config.speakerName && (
            <div style={{ color: "#F8FAFC", fontSize: 28, fontWeight: 900 }}>
              {config.speakerName}
            </div>
          )}
        </div>
      </div>

      {/* Main Podcast Quote */}
      <div
        style={{
          color: "#F8FAFC",
          fontSize: isLandscape ? 32 : 36,
          fontWeight: 800,
          lineHeight: 1.4,
          borderLeft: `5px solid ${accent}`,
          paddingLeft: 22,
        }}
      >
        “{config.quote}”
      </div>

      {/* Real Audio-Reactive Bars at bottom of card */}
      {config.audioSrc && (
        <AudioVisualizer
          config={{
            audioSrc: config.audioSrc,
            style: "bars",
            color: accent,
            accentColor: "#38BDF8",
            barCount: 32,
            position: "bottom",
            bottom: 24,
            height: 76,
          }}
        />
      )}
    </div>
  );
};
