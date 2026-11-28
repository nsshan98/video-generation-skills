import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useAudioData, visualizeAudio, visualizeAudioWaveform } from "@remotion/media-utils";

export type AudioVisualizerStyle = "bars" | "wave" | "pulse_ring" | "orb";

export interface AudioVisualizerConfig {
  audioSrc: string;
  style?: AudioVisualizerStyle;
  color?: string;
  accentColor?: string;
  barCount?: number; // Power of 2 works best for visualizeAudio: 16, 32, 64
  position?: "bottom" | "top" | "center";
  height?: number;
  opacity?: number;
  bottom?: number;
  top?: number;
}

interface AudioVisualizerProps {
  config?: AudioVisualizerConfig;
}

const AudioVisualizerInner: React.FC<{ config: AudioVisualizerConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const resolvedSrc =
    config.audioSrc.startsWith("http://") ||
    config.audioSrc.startsWith("https://") ||
    config.audioSrc.startsWith("data:")
      ? config.audioSrc
      : staticFile(config.audioSrc);

  const audioData = useAudioData(resolvedSrc);
  if (!audioData) return null;

  const isLandscape = width > height;
  const vizStyle = config.style || "bars";
  const color = config.color || "#22C55E";
  const accentColor = config.accentColor || "#38BDF8";
  const opacity = config.opacity ?? 0.92;
  const barCount = config.barCount ?? 32;
  const vizHeight = config.height ?? (isLandscape ? 110 : 120);

  // Place safely above bottom caption pill by default
  const posStyle: React.CSSProperties =
    config.position === "top"
      ? { top: config.top ?? (isLandscape ? 32 : 120) }
      : config.position === "center"
      ? { top: "50%", transform: "translate(-50%, -50%)" }
      : { bottom: config.bottom ?? (isLandscape ? 40 : 280) };

  if (vizStyle === "wave") {
    const waveform = visualizeAudioWaveform({
      audioData,
      frame,
      fps,
      windowInSeconds: 0.08,
      numberOfSamples: Math.max(32, barCount),
    });

    const svgW = isLandscape ? 880 : 820;
    const midY = vizHeight / 2;
    const points = waveform
      .map((v, i) => {
        const x = (i / Math.max(1, waveform.length - 1)) * svgW;
        const y = midY + v * (vizHeight * 0.45);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    return (
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform: config.position === "center" ? undefined : "translateX(-50%)",
          ...posStyle,
          width: svgW,
          height: vizHeight,
          opacity,
          zIndex: 42,
          pointerEvents: "none",
        }}
      >
        <svg width={svgW} height={vizHeight} viewBox={`0 0 ${svgW} ${vizHeight}`}>
          <polyline
            fill="none"
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
      </div>
    );
  }

  // Frequency spectrum for bars / pulse_ring / orb
  const freqSamples = Math.pow(2, Math.max(4, Math.min(7, Math.round(Math.log2(barCount)))));
  const frequencies = visualizeAudio({
    audioData,
    frame,
    fps,
    numberOfSamples: freqSamples,
    optimizeFor: "speed",
  });

  if (vizStyle === "pulse_ring" || vizStyle === "orb") {
    const bass = frequencies.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
    const scale = 1 + Math.min(0.45, bass * 1.1);
    const size = config.height ?? 180;

    return (
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform:
            config.position === "center"
              ? `translate(-50%, -50%) scale(${scale})`
              : `translateX(-50%) scale(${scale})`,
          ...posStyle,
          width: size,
          height: size,
          borderRadius: "50%",
          border: `4px solid ${color}`,
          background:
            vizStyle === "orb"
              ? `radial-gradient(circle, ${color}55 0%, ${accentColor}22 60%, transparent 100%)`
              : "transparent",
          boxShadow: `0 0 ${Math.round(24 + bass * 48)}px ${color}88`,
          opacity,
          zIndex: 42,
          pointerEvents: "none",
        }}
      />
    );
  }

  // Default: sleek mirror bars
  const visibleBars = frequencies.slice(0, Math.min(frequencies.length, barCount));
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        transform: config.position === "center" ? undefined : "translateX(-50%)",
        ...posStyle,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 6,
        height: vizHeight,
        opacity,
        zIndex: 42,
        pointerEvents: "none",
      }}
    >
      {visibleBars.map((val, idx) => {
        const barH = Math.max(8, Math.min(vizHeight, Math.round(val * vizHeight * 2.4)));
        return (
          <div
            key={idx}
            style={{
              width: isLandscape ? 10 : 9,
              height: barH,
              borderRadius: 999,
              background: `linear-gradient(180deg, ${accentColor}, ${color})`,
              boxShadow: `0 0 10px ${color}55`,
            }}
          />
        );
      })}
    </div>
  );
};

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ config }) => {
  if (!config || !config.audioSrc) return null;
  return <AudioVisualizerInner config={config} />;
};
