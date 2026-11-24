import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export type KineticStyle = "3d_flip" | "stagger_wave" | "blur_snap" | "neon_pulse";

export interface KineticTextConfig {
  text: string;
  style?: KineticStyle;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  delayFrames?: number;
  align?: "center" | "left" | "right";
  top?: number;
}

interface KineticTextProps {
  config?: KineticTextConfig;
}

export const KineticText: React.FC<KineticTextProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!config || !config.text) return null;

  const styleType = config.style || "blur_snap";
  const delay = config.delayFrames ?? 0;
  const localFrame = Math.max(0, frame - delay);
  const words = config.text.trim().split(/\s+/);
  const top = config.top ?? 500;
  const fontSize = config.fontSize ?? 48;
  const color = config.color ?? "#ffffff";
  const accent = config.accentColor ?? "#22c55e";

  return (
    <div
      style={{
        position: "absolute",
        top: `${top}px`,
        left: "50%",
        transform: "translateX(-50%)",
        width: "90%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: config.align === "left" ? "flex-start" : config.align === "right" ? "flex-end" : "center",
        gap: "14px 18px",
        zIndex: 55,
        pointerEvents: "none",
        perspective: "800px",
      }}
    >
      {words.map((word, i) => {
        const wordDelay = i * 3;
        const wordFrame = Math.max(0, localFrame - wordDelay);
        const spr = spring({
          frame: wordFrame,
          fps,
          config: { damping: 13, stiffness: 160 },
        });

        let transform = "";
        let opacity = 1;
        let filter = "none";

        switch (styleType) {
          case "3d_flip": {
            const rotX = interpolate(spr, [0, 1], [90, 0]);
            transform = `rotateX(${rotX}deg) scale(${spr})`;
            opacity = spr;
            break;
          }
          case "stagger_wave": {
            const y = interpolate(spr, [0, 1], [40, 0]);
            transform = `translateY(${y}px) scale(${spr})`;
            opacity = spr;
            break;
          }
          case "blur_snap": {
            const blurVal = interpolate(spr, [0, 1], [10, 0]);
            const scaleVal = interpolate(spr, [0, 1], [1.35, 1]);
            filter = `blur(${blurVal}px)`;
            transform = `scale(${scaleVal})`;
            opacity = spr;
            break;
          }
          case "neon_pulse":
          default: {
            const pulse = Math.sin((localFrame + i * 6) * 0.2) * 6 + 10;
            transform = `scale(${spr})`;
            opacity = spr;
            filter = `drop-shadow(0 0 ${pulse}px ${accent})`;
            break;
          }
        }

        const isHighlighted = i % 3 === 0 || word.includes("!") || word.includes("৳") || word.includes("$");

        return (
          <span
            key={i}
            style={{
              fontFamily: "'Hind Siliguri', 'Inter', sans-serif",
              fontSize: `${fontSize}px`,
              fontWeight: 900,
              color: isHighlighted ? accent : color,
              display: "inline-block",
              whiteSpace: "nowrap",
              transform,
              opacity,
              filter,
              lineHeight: 1.2,
              textShadow: "0 4px 14px rgba(0,0,0,0.8)",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
