import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ShotcraftPreset =
  | "none"
  | "2.5d_tilt"
  | "3d_orbit"
  | "dolly_zoom"
  | "hero_reveal"
  | "card_flip"
  | "float_perspective";

export interface ShotcraftCameraConfig {
  preset: ShotcraftPreset;
  intensity?: number; // 0.5 to 2.0, default 1.0
  perspective?: number; // default 1200
  startFrame?: number;
  durationFrames?: number;
}

interface ShotcraftCameraProps {
  config?: ShotcraftCameraConfig;
  children: React.ReactNode;
}

/**
 * Pure-CSS GPU-accelerated 2.5D/3D camera rig (inspired by video-shotcraft).
 * Delivers perspective tilt, orbit, and dolly depth with zero WebGL render overhead.
 */
export const ShotcraftCamera: React.FC<ShotcraftCameraProps> = ({
  config,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  if (!config || !config.preset || config.preset === "none") {
    return <>{children}</>;
  }

  const start = config.startFrame ?? 0;
  const dur = config.durationFrames ?? durationInFrames;
  const localFrame = Math.max(0, frame - start);
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, dur)));
  const k = config.intensity ?? 1.0;
  const perspective = config.perspective ?? 1200;

  let rotateX = 0;
  let rotateY = 0;
  let rotateZ = 0;
  let scale = 1;
  let translateY = 0;

  switch (config.preset) {
    case "2.5d_tilt": {
      const enter = spring({
        frame: localFrame,
        fps,
        config: { damping: 16, stiffness: 90, mass: 0.9 },
      });
      rotateX = interpolate(enter, [0, 1], [14 * k, 5 * k]);
      rotateY = interpolate(progress, [0, 1], [-8 * k, 8 * k]);
      scale = interpolate(enter, [0, 1], [0.92, 1.03]);
      break;
    }
    case "3d_orbit": {
      rotateY = Math.sin(progress * Math.PI * 2) * 10 * k;
      rotateX = Math.cos(progress * Math.PI * 2) * 4 * k;
      scale = 1.02 + Math.sin(progress * Math.PI) * 0.04 * k;
      break;
    }
    case "dolly_zoom": {
      scale = interpolate(progress, [0, 1], [1.0, 1.14 * k], {
        extrapolateRight: "clamp",
      });
      rotateX = interpolate(progress, [0, 1], [6 * k, 0], {
        extrapolateRight: "clamp",
      });
      break;
    }
    case "hero_reveal": {
      const reveal = spring({
        frame: localFrame,
        fps,
        config: { damping: 14, stiffness: 100 },
      });
      rotateX = interpolate(reveal, [0, 1], [22 * k, 0]);
      translateY = interpolate(reveal, [0, 1], [40 * k, 0]);
      scale = interpolate(reveal, [0, 1], [0.88, 1]);
      break;
    }
    case "card_flip": {
      const flip = spring({
        frame: localFrame,
        fps,
        config: { damping: 15, stiffness: 110 },
      });
      rotateY = interpolate(flip, [0, 1], [-90, 0]);
      scale = interpolate(flip, [0, 0.5, 1], [0.85, 0.96, 1]);
      break;
    }
    case "float_perspective": {
      rotateX = Math.sin(localFrame * 0.05) * 4 * k;
      rotateY = Math.cos(localFrame * 0.04) * 6 * k;
      rotateZ = Math.sin(localFrame * 0.03) * 1.2 * k;
      translateY = Math.sin(localFrame * 0.06) * 8 * k;
      break;
    }
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        perspective: `${perspective}px`,
        transformStyle: "preserve-3d",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `translateY(${translateY}px) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
};
