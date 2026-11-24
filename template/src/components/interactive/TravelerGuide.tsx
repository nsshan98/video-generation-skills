import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

export interface TravelerWaypoint {
  x: number;
  y: number;
  atFrame: number;
  label?: string;
}

export interface TravelerConfig {
  enabled?: boolean;
  color?: string;
  size?: number;
  waypoints?: TravelerWaypoint[];
}

interface TravelerGuideProps {
  config?: TravelerConfig;
}

export const TravelerGuide: React.FC<TravelerGuideProps> = ({ config }) => {
  const frame = useCurrentFrame();

  if (!config || config.enabled === false) return null;

  const color = config.color || "#38bdf8";
  const size = config.size || 22;
  const waypoints = config.waypoints || [
    { x: 540, y: 320, atFrame: 0, label: "Start" },
    { x: 540, y: 720, atFrame: 45, label: "Explore" },
    { x: 540, y: 1100, atFrame: 90, label: "Convert" },
  ];

  if (waypoints.length === 0) return null;

  // Single-point fallback
  if (waypoints.length === 1) {
    const single = waypoints[0];
    return (
      <div
        style={{
          position: "absolute",
          left: single.x,
          top: single.y,
          transform: "translate(-50%, -50%)",
          zIndex: 18,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            backgroundColor: color,
            boxShadow: `0 0 20px ${color}, 0 0 40px ${color}`,
          }}
        />
        {single.label && (
          <div
            style={{
              position: "absolute",
              top: size + 8,
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: `1px solid ${color}80`,
              borderRadius: 8,
              padding: "4px 10px",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {single.label}
          </div>
        )}
      </div>
    );
  }

  // Sort and resolve strictly increasing frames
  const sorted = [...waypoints].sort((a, b) => {
    const fa = (a as any).atFrame ?? (a as any).frame ?? 0;
    const fb = (b as any).atFrame ?? (b as any).frame ?? 0;
    return fa - fb;
  });

  const frames: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];

  sorted.forEach((w, idx) => {
    let f = (w as any).atFrame ?? (w as any).frame ?? 0;
    if (idx > 0 && f <= frames[idx - 1]) {
      f = frames[idx - 1] + 1;
    }
    frames.push(f);
    xs.push(w.x);
    ys.push(w.y);
  });

  const currentX = interpolate(frame, frames, xs, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currentY = interpolate(frame, frames, ys, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Pulse ring animation
  const pulse = (frame % 24) / 24;
  const ringScale = 1 + pulse * 1.5;
  const ringOpacity = 1 - pulse;

  // Active label matching nearest waypoint
  const activeWp = waypoints.reduce((prev, curr) =>
    Math.abs(curr.atFrame - frame) < Math.abs(prev.atFrame - frame) ? curr : prev
  );

  return (
    <div
      style={{
        position: "absolute",
        left: `${currentX}px`,
        top: `${currentY}px`,
        transform: "translate(-50%, -50%)",
        zIndex: 68,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {/* Outer Pulse Ring */}
      <div
        style={{
          position: "absolute",
          width: `${size * 2}px`,
          height: `${size * 2}px`,
          borderRadius: "50%",
          border: `2px solid ${color}`,
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />

      {/* Core Glowing Orb */}
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          boxShadow: `0 0 16px ${color}, 0 0 32px ${color}`,
          border: `3px solid ${color}`,
        }}
      />

      {/* Optional Context Label */}
      {activeWp?.label && (
        <div
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.9)",
            border: `1.5px solid ${color}`,
            borderRadius: 14,
            padding: "2px 10px",
            color: "#ffffff",
            fontSize: 12,
            fontWeight: 800,
            fontFamily: "system-ui, sans-serif",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.6)",
          }}
        >
          {activeWp.label}
        </div>
      )}
    </div>
  );
};
