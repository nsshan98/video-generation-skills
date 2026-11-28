import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { VideoClipItem } from "../../timelineTypes";

interface CinemaVfxLayerProps {
  item: VideoClipItem;
  durationInFrames: number;
  barHeightPx: number;
  accent: string;
}

/**
 * Pure GPU-composited Premiere / Viral CapCut Pro VFX overlay layer:
 * strobe flash, chromatic glitch burst, light leak sweep, anamorphic streak,
 * camera viewfinder HUD, subtle film shimmer, and stacked poster typography.
 */
export const CinemaVfxLayer: React.FC<CinemaVfxLayerProps> = ({
  item,
  durationInFrames,
  barHeightPx,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;

  // 1. Beat-Drop Exposure Strobe Flash (`flashIn`)
  let flashOpacity = 0;
  let flashColor = "#ffffff";
  if (item.flashIn) {
    const fCfg = typeof item.flashIn === "object" ? item.flashIn : {};
    const fDur = fCfg.frames ?? 5;
    const peak = fCfg.peakOpacity ?? 0.82;
    flashColor = fCfg.color ?? "#ffffff";
    if (frame <= fDur) {
      flashOpacity = interpolate(frame, [0, 1, fDur], [peak, peak * 0.88, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  // 2. Chromatic Glitch Scan Burst (`glitchBurst`)
  let glitchActive = false;
  let glitchShift = 0;
  if (item.glitchBurst) {
    const gCfg = typeof item.glitchBurst === "object" ? item.glitchBurst : {};
    const gFrames = gCfg.frames ?? 6;
    const gMax = gCfg.intensity ?? 18;
    if (frame < gFrames) {
      glitchActive = true;
      const decay = 1 - frame / Math.max(1, gFrames);
      glitchShift = Math.sin(frame * 3.7) * gMax * decay;
    }
  }

  // 3. Anamorphic Light-Leak Sweep (`lightLeak`)
  const hasLightLeak = Boolean(item.lightLeak);
  const leakColor =
    typeof item.lightLeak === "object" && item.lightLeak.color
      ? item.lightLeak.color
      : "#fb923c";
  const leakAlpha =
    typeof item.lightLeak === "object" && item.lightLeak.intensity !== undefined
      ? item.lightLeak.intensity
      : 0.42;
  const leakShiftX = hasLightLeak
    ? interpolate(frame, [0, Math.max(1, durationInFrames)], [-220, 260], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // 4. Anamorphic Horizontal Lens Flare (`anamorphicFlare`)
  const flareColor =
    typeof item.anamorphicFlare === "object" && item.anamorphicFlare.color
      ? item.anamorphicFlare.color
      : "#38bdf8";
  const flareEnter = item.anamorphicFlare
    ? interpolate(frame, [0, 7, 26], [0, 0.9, 0.25], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // 5. RED / ARRI Camera Viewfinder HUD (`viewfinderHud`)
  const hudCfg =
    item.viewfinderHud === true
      ? { tag: "RAW", fpsLabel: "120FPS", resolution: "4K", bpm: 124 }
      : typeof item.viewfinderHud === "object"
      ? item.viewfinderHud
      : null;

  const hudRecBlink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0.25;
  const tcSec = Math.floor(frame / fps);
  const tcFrames = frame % Math.max(1, fps);
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const timecodeStr = `00:00:${pad2(tcSec)}:${pad2(tcFrames)}`;

  // 6. Pro Masked Poster Headline with Outline Ghost (`posterHeadline`)
  const poster = item.posterHeadline;
  const posterSpring = poster
    ? spring({
        frame: Math.max(0, frame - 2),
        fps,
        config: { damping: 14, stiffness: 170, mass: 0.7 },
      })
    : 1;
  const posterSlideY = interpolate(posterSpring, [0, 1], [68, 0]);
  const posterExitOp =
    durationInFrames > 14
      ? interpolate(
          frame,
          [durationInFrames - 6, durationInFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 1;

  const safeTop = Math.max(barHeightPx + 24, 52);
  const safeBottom = Math.max(barHeightPx + 24, 52);

  return (
    <>
      {hasLightLeak && (
        <div
          style={{
            position: "absolute",
            top: -180,
            bottom: -180,
            left: -340,
            right: -340,
            pointerEvents: "none",
            zIndex: 22,
            opacity: leakAlpha,
            transform: `translateX(${leakShiftX.toFixed(1)}px)`,
            background: `radial-gradient(circle at 28% 24%, ${leakColor}aa 0%, rgba(239,68,68,0.35) 26%, rgba(0,0,0,0) 60%)`,
          }}
        />
      )}

      {item.anamorphicFlare && (
        <div
          style={{
            position: "absolute",
            top: barHeightPx + (isLandscape ? 80 : 190),
            left: "5%",
            right: "5%",
            height: 4,
            borderRadius: 99,
            opacity: flareEnter,
            background: `linear-gradient(90deg, transparent 0%, ${flareColor} 35%, #ffffff 50%, ${flareColor} 65%, transparent 100%)`,
            boxShadow: `0 0 28px 6px ${flareColor}88`,
            pointerEvents: "none",
            zIndex: 25,
          }}
        />
      )}

      {item.filmGrain && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 24,
            opacity: 0.06,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 3px)",
            transform: `translateY(${(frame % 3) * 1}px)`,
          }}
        />
      )}

      {glitchActive && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 38 }}>
          <div
            style={{
              position: "absolute",
              top: "22%",
              left: 0,
              right: 0,
              height: "14%",
              backgroundColor: "rgba(56, 189, 248, 0.24)",
              transform: `translateX(${glitchShift.toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "58%",
              left: 0,
              right: 0,
              height: "10%",
              backgroundColor: "rgba(239, 68, 68, 0.26)",
              transform: `translateX(${(-glitchShift * 1.2).toFixed(1)}px)`,
            }}
          />
        </AbsoluteFill>
      )}

      {hudCfg && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35 }}>
          {/* Corner Brackets */}
          {[
            { top: safeTop, left: 36, borderTop: "3px solid rgba(255,255,255,0.65)", borderLeft: "3px solid rgba(255,255,255,0.65)" },
            { top: safeTop, right: 36, borderTop: "3px solid rgba(255,255,255,0.65)", borderRight: "3px solid rgba(255,255,255,0.65)" },
            { bottom: safeBottom, left: 36, borderBottom: "3px solid rgba(255,255,255,0.65)", borderLeft: "3px solid rgba(255,255,255,0.65)" },
            { bottom: safeBottom, right: 36, borderBottom: "3px solid rgba(255,255,255,0.65)", borderRight: "3px solid rgba(255,255,255,0.65)" },
          ].map((corner, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                width: 28,
                height: 28,
                ...corner,
              }}
            />
          ))}

          {/* Top Left REC Indicator */}
          <div
            style={{
              position: "absolute",
              top: safeTop + 14,
              left: 56,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "ui-monospace, monospace",
              fontSize: 20,
              fontWeight: 800,
              color: "rgba(255,255,255,0.9)",
              letterSpacing: "0.08em",
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 99,
                backgroundColor: "#ef4444",
                opacity: hudRecBlink,
                boxShadow: "0 0 10px #ef4444",
              }}
            />
            <span>REC</span>
            <span style={{ color: "rgba(255,255,255,0.55)", fontWeight: 600 }}>
              {timecodeStr}
            </span>
          </div>

          {/* Top Right Camera Telemetry */}
          <div
            style={{
              position: "absolute",
              top: safeTop + 14,
              right: 56,
              fontFamily: "ui-monospace, monospace",
              fontSize: 18,
              fontWeight: 700,
              color: "rgba(255,255,255,0.8)",
              letterSpacing: "0.06em",
            }}
          >
            {hudCfg.resolution ?? "4K"} • {hudCfg.fpsLabel ?? "120FPS"} • {hudCfg.bpm ?? 124} BPM
          </div>
        </AbsoluteFill>
      )}

      {poster && poster.mainText && (
        <div
          style={{
            position: "absolute",
            top: poster.top ?? (isLandscape ? "36%" : "39%"),
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: posterExitOp,
            zIndex: 52,
            pointerEvents: "none",
          }}
        >
          {poster.ghostText && (
            <div
              style={{
                position: "absolute",
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: isLandscape ? 128 : 118,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                textTransform: "uppercase",
                color: "transparent",
                WebkitTextStroke: "2px rgba(255, 255, 255, 0.24)",
                transform: `scale(${(0.95 + posterSpring * 0.08).toFixed(3)})`,
                whiteSpace: "nowrap",
              }}
            >
              {poster.ghostText}
            </div>
          )}

          {poster.topLabel && (
            <div
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: isLandscape ? 22 : 24,
                fontWeight: 800,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: poster.accentColor || accent,
                marginBottom: 8,
                textShadow: "0 2px 12px rgba(0,0,0,0.85)",
              }}
            >
              {poster.topLabel}
            </div>
          )}

          <div style={{ overflow: "hidden", padding: "4px 20px" }}>
            <div
              style={{
                fontFamily: "'Hind Siliguri', 'Inter', system-ui, sans-serif",
                fontSize: isLandscape ? 88 : 82,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: "#ffffff",
                textAlign: "center",
                transform: `translateY(${posterSlideY.toFixed(1)}px)`,
                textShadow: `0 6px 28px rgba(0,0,0,0.9), 0 0 24px ${poster.accentColor || accent}55`,
              }}
            >
              {poster.mainText}
            </div>
          </div>
        </div>
      )}

      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: flashColor,
            opacity: flashOpacity,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}
    </>
  );
};
