import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface CyberHudConfig {
  enabled?: boolean;
  accentColor?: string;
  showTimecode?: boolean;
  showWaveform?: boolean;
  label?: string;
}

interface CyberHudOverlayProps {
  config?: CyberHudConfig;
}

export const CyberHudOverlay: React.FC<CyberHudOverlayProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || config.enabled === false) return null;

  const color = config.accentColor || "#38bdf8";
  const isLandscape = width > height;

  // Frame-accurate timecode calculation: 00:MM:SS:FF
  const totalSeconds = Math.floor(frame / fps);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const frameRem = frame % fps;
  const timecode = `00:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}:${String(frameRem).padStart(2, "0")}`;

  const pad = isLandscape ? 36 : 28;
  const cornerSize = isLandscape ? 40 : 32;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 42,
        overflow: "hidden",
      }}
    >
      {/* 1. Top-Left Reticle & REC Status */}
      <div style={{ position: "absolute", top: pad, left: pad, display: "flex", flexDirection: "column", gap: 8 }}>
        <svg width={cornerSize} height={cornerSize} viewBox="0 0 40 40" fill="none">
          <path d="M2 18V2H18" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "monospace", fontSize: 13, fontWeight: 800, color }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: frame % 30 < 15 ? "#ef4444" : "transparent",
            }}
          />
          <span>REC</span>
          <span style={{ color: "#94a3b8" }}>• {fps}FPS</span>
        </div>
      </div>

      {/* 2. Top-Right Reticle & Timecode */}
      <div
        style={{
          position: "absolute",
          top: pad,
          right: pad,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 8,
        }}
      >
        <svg width={cornerSize} height={cornerSize} viewBox="0 0 40 40" fill="none">
          <path d="M38 18V2H22" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
        {config.showTimecode !== false && (
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 14,
              fontWeight: 900,
              color: "#f8fafc",
              letterSpacing: "0.08em",
              backgroundColor: "rgba(15, 23, 42, 0.75)",
              padding: "2px 8px",
              borderRadius: 6,
              border: `1px solid ${color}40`,
            }}
          >
            {timecode}
          </div>
        )}
      </div>

      {/* 3. Bottom-Left Reticle & Resolution Stamp */}
      <div
        style={{
          position: "absolute",
          bottom: isLandscape ? pad : pad + 260, // Keep above caption safe-zone in vertical
          left: pad,
          display: "flex",
          flexDirection: "column-reverse",
          gap: 8,
        }}
      >
        <svg width={cornerSize} height={cornerSize} viewBox="0 0 40 40" fill="none">
          <path d="M2 22V38H18" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>
          <span>{width}×{height}</span>
          {config.label && <span style={{ color, marginLeft: 8 }}>[{config.label}]</span>}
        </div>
      </div>

      {/* 4. Bottom-Right Reticle & Mini Audio Waveform */}
      <div
        style={{
          position: "absolute",
          bottom: isLandscape ? pad : pad + 260,
          right: pad,
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "flex-end",
          gap: 8,
        }}
      >
        <svg width={cornerSize} height={cornerSize} viewBox="0 0 40 40" fill="none">
          <path d="M38 22V38H22" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
        {config.showWaveform !== false && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 16 }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const h = Math.abs(Math.sin((frame + i * 8) * 0.25)) * 14 + 3;
              return (
                <div
                  key={i}
                  style={{
                    width: 3,
                    height: `${h}px`,
                    backgroundColor: color,
                    borderRadius: 2,
                    opacity: 0.85,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
