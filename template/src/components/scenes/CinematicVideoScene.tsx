import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  MotionPreset,
  VideoClipItem,
  VideoColorGrade,
} from "../../timelineTypes";
import {
  AnimatedCursor,
  AudioVisualizer,
  CountUpNumber,
  ParticleBurst,
  ShotcraftCamera,
} from "../interactive";
import { KineticText, MarkerHighlight, SubtitlePill, CinemaVfxLayer } from "../overlays";

interface ColorGradeSpec {
  filter: string;
  wash?: string;
  blendMode?: React.CSSProperties["mixBlendMode"];
}

const COLOR_GRADES: Record<VideoColorGrade, ColorGradeSpec> = {
  none: { filter: "none" },
  teal_orange: {
    filter: "contrast(1.16) saturate(1.22) brightness(0.97) sepia(0.14)",
    wash: "linear-gradient(135deg, rgba(14,116,144,0.24) 0%, rgba(234,88,12,0.18) 100%)",
    blendMode: "soft-light",
  },
  apple_clean: {
    filter: "contrast(1.06) saturate(1.08) brightness(1.05)",
  },
  moody_gym: {
    filter: "contrast(1.28) saturate(0.84) brightness(0.92)",
    wash: "linear-gradient(180deg, rgba(15,23,42,0.3) 0%, rgba(30,41,59,0.2) 100%)",
    blendMode: "multiply",
  },
  warm_film: {
    filter: "contrast(1.1) saturate(1.18) sepia(0.24) brightness(1.01)",
    wash: "linear-gradient(160deg, rgba(245,158,11,0.16) 0%, rgba(180,83,9,0.14) 100%)",
    blendMode: "soft-light",
  },
  cyber_neon: {
    filter: "contrast(1.22) saturate(1.42) hue-rotate(-8deg) brightness(0.98)",
    wash: "linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(168,85,247,0.2) 100%)",
    blendMode: "soft-light",
  },
  bw_noir: {
    filter: "grayscale(1) contrast(1.36) brightness(0.95)",
  },
};

function resolveMediaSrc(src: string): string {
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:")
  ) {
    return src;
  }
  return staticFile(src);
}

/**
 * Computes GPU-friendly camera pan/zoom/punch/handheld CSS transform shared by video & still clips.
 */
export function computeCameraMotionTransform(
  motion: MotionPreset | undefined,
  frame: number,
  durationInFrames: number,
  overrides?: {
    zoomFrom?: number;
    zoomTo?: number;
    panXFrom?: number;
    panXTo?: number;
    panYFrom?: number;
    panYTo?: number;
  }
): string {
  const safeDur = Math.max(1, durationInFrames);

  if (motion === "punch_115") {
    const snap = interpolate(frame, [0, 8, safeDur], [1.0, 1.15, 1.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return `scale(${snap.toFixed(4)})`;
  }

  if (motion === "handheld") {
    const swayX = Math.sin(frame * 0.14) * 10 + Math.cos(frame * 0.07) * 5;
    const swayY = Math.cos(frame * 0.12) * 7;
    const tilt = Math.sin(frame * 0.09) * 0.65;
    const zoom = interpolate(frame, [0, safeDur], [1.06, 1.11], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return `scale(${zoom.toFixed(4)}) translate(${swayX.toFixed(1)}px, ${swayY.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
  }

  let zoomStart = overrides?.zoomFrom ?? 1.0;
  let zoomEnd = overrides?.zoomTo ?? (motion ? 1.1 : 1.0);
  let panXStart = overrides?.panXFrom ?? 0;
  let panXEnd = overrides?.panXTo ?? 0;
  let panYStart = overrides?.panYFrom ?? 0;
  let panYEnd = overrides?.panYTo ?? 0;

  if (motion === "zoom-in") {
    zoomStart = overrides?.zoomFrom ?? 1.0;
    zoomEnd = overrides?.zoomTo ?? 1.18;
  } else if (motion === "zoom-out") {
    zoomStart = overrides?.zoomFrom ?? 1.2;
    zoomEnd = overrides?.zoomTo ?? 1.03;
  } else if (motion === "pan-left") {
    zoomStart = overrides?.zoomFrom ?? 1.12;
    zoomEnd = overrides?.zoomTo ?? 1.14;
    panXStart = overrides?.panXFrom ?? 40;
    panXEnd = overrides?.panXTo ?? -40;
  } else if (motion === "pan-right") {
    zoomStart = overrides?.zoomFrom ?? 1.12;
    zoomEnd = overrides?.zoomTo ?? 1.14;
    panXStart = overrides?.panXFrom ?? -40;
    panXEnd = overrides?.panXTo ?? 40;
  } else if (motion === "drift") {
    zoomStart = overrides?.zoomFrom ?? 1.05;
    zoomEnd = overrides?.zoomTo ?? 1.15;
    panXStart = overrides?.panXFrom ?? -20;
    panXEnd = overrides?.panXTo ?? 25;
    panYStart = overrides?.panYFrom ?? -15;
    panYEnd = overrides?.panYTo ?? 20;
  } else if (motion === "static") {
    zoomStart = 1.0;
    zoomEnd = 1.0;
  }

  const scale = interpolate(frame, [0, safeDur], [zoomStart, zoomEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, safeDur], [panXStart, panXEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [0, safeDur], [panYStart, panYEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return `scale(${scale.toFixed(4)}) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
}

const SpeedRampedVideoLayer: React.FC<{
  src: string;
  durationInFrames: number;
  fps: number;
  startFromSec?: number;
  playbackRate?: number;
  speedRamp?: { from: number; to: number; segments?: number };
  fit?: "cover" | "contain";
  volume?: number;
  muted?: boolean;
}> = ({
  src,
  durationInFrames,
  fps,
  startFromSec = 0,
  playbackRate = 1,
  speedRamp,
  fit = "cover",
  volume = 1,
  muted = false,
}) => {
  const resolved = resolveMediaSrc(src);
  const baseStartFrames = Math.max(0, Math.round(startFromSec * fps));
  const videoStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: fit,
  };

  if (!speedRamp || speedRamp.from === speedRamp.to) {
    const rate = Math.max(0.25, Math.min(4, speedRamp?.from ?? playbackRate));
    return (
      <OffthreadVideo
        src={resolved}
        style={videoStyle}
        volume={volume}
        muted={muted}
        playbackRate={rate}
        startFrom={baseStartFrames}
      />
    );
  }

  // Sub-divide clip into contiguous numeric-rate slices so OffthreadVideo stays frame-accurate
  const segCount = Math.max(2, Math.min(6, speedRamp.segments ?? 4));
  const sliceLen = Math.floor(durationInFrames / segCount);
  const slices: Array<{
    from: number;
    dur: number;
    sourceStart: number;
    rate: number;
  }> = [];

  let timelineCursor = 0;
  let sourceCursor = baseStartFrames;

  for (let i = 0; i < segCount; i++) {
    const isLast = i === segCount - 1;
    const dur = isLast ? Math.max(1, durationInFrames - timelineCursor) : Math.max(1, sliceLen);
    const t = segCount > 1 ? i / (segCount - 1) : 0;
    const rate = Math.max(
      0.25,
      Math.min(4, speedRamp.from + (speedRamp.to - speedRamp.from) * t)
    );
    slices.push({
      from: timelineCursor,
      dur,
      sourceStart: Math.round(sourceCursor),
      rate: Number(rate.toFixed(2)),
    });
    timelineCursor += dur;
    sourceCursor += dur * rate;
  }

  return (
    <>
      {slices.map((sl, idx) => (
        <Sequence key={idx} from={sl.from} durationInFrames={sl.dur}>
          <OffthreadVideo
            src={resolved}
            style={videoStyle}
            volume={volume}
            muted={muted}
            playbackRate={sl.rate}
            startFrom={sl.sourceStart}
          />
        </Sequence>
      ))}
    </>
  );
};

export const CinematicVideoScene: React.FC<{
  item: VideoClipItem;
  durationInFrames: number;
  fps: number;
}> = ({ item, durationInFrames, fps }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;

  const fadeInFrames = item.fadeIn ? Math.round(item.fadeIn * fps) : 0;
  const fadeOutFrames = item.fadeOut ? Math.round(item.fadeOut * fps) : 0;
  const opacity = interpolate(
    frame,
    [
      0,
      fadeInFrames || 1,
      Math.max(1, durationInFrames - (fadeOutFrames || 1)),
      durationInFrames,
    ],
    [fadeInFrames ? 0 : 1, 1, 1, fadeOutFrames ? 0 : 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const gradeSpec = COLOR_GRADES[item.colorGrade ?? "none"] ?? COLOR_GRADES.none;
  const baseMotionTransform = computeCameraMotionTransform(
    item.motion,
    frame,
    durationInFrames,
    {
      zoomFrom: item.zoomFrom,
      zoomTo: item.zoomTo,
      panXFrom: item.panXFrom,
      panXTo: item.panXTo,
      panYFrom: item.panYFrom,
      panYTo: item.panYTo,
    }
  );

  // Whip Zoom entrance impulse (Premiere / CapCut pro beat-hit zoom snap)
  let whipExtra = "";
  if (item.whipZoom) {
    const wSpring = spring({
      frame,
      fps,
      config:
        item.whipZoom === "bounce"
          ? { damping: 10, stiffness: 220, mass: 0.7 }
          : { damping: 15, stiffness: 240, mass: 0.6 },
    });
    const startScale = item.whipZoom === "out" ? 0.86 : 1.32;
    const wScale = interpolate(wSpring, [0, 1], [startScale, 1.0]);
    const wTilt = interpolate(frame, [0, 8], [item.whipZoom === "out" ? -2.2 : 2.2, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    whipExtra = ` scale(${wScale.toFixed(4)}) rotate(${wTilt.toFixed(2)}deg)`;
  }

  // Impact Trauma Camera Shake (exponentially decays within ~10 frames)
  let shakeExtra = "";
  if (item.impactShake) {
    const sCfg = typeof item.impactShake === "object" ? item.impactShake : {};
    const amp = sCfg.intensity ?? 18;
    const decayDur = sCfg.decayFrames ?? 11;
    if (frame < decayDur) {
      const env = Math.exp(-frame * (4 / Math.max(1, decayDur)));
      const sx = Math.sin(frame * 2.8) * amp * env;
      const sy = Math.cos(frame * 3.4) * (amp * 0.65) * env;
      const sr = Math.sin(frame * 2.1) * 1.4 * env;
      shakeExtra = ` translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${sr.toFixed(2)}deg)`;
    }
  }

  const cameraTransform = `${baseMotionTransform}${whipExtra}${shakeExtra}`;

  const accent = item.accentColor || "#22c55e";
  const splitMode = item.splitMode || "none";
  const hasSecondary = Boolean(item.secondaryVideoSrc || item.secondaryImageSrc);
  const isSplit =
    hasSecondary &&
    (splitMode === "split_horizontal" || splitMode === "split_vertical");
  const isPip = hasSecondary && splitMode.startsWith("pip_");

  const renderSecondaryMedia = () => {
    if (item.secondaryVideoSrc) {
      return (
        <OffthreadVideo
          src={resolveMediaSrc(item.secondaryVideoSrc)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          volume={0}
          muted
          playbackRate={item.secondaryPlaybackRate ?? 1}
          startFrom={Math.round((item.secondaryStartFrom ?? 0) * fps)}
        />
      );
    }
    if (item.secondaryImageSrc) {
      return (
        <Img
          src={resolveMediaSrc(item.secondaryImageSrc)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      );
    }
    return null;
  };

  // 2.39:1 Cinema Letterbox Matte Calculation
  const letterboxCfg =
    item.letterbox === true
      ? { ratio: 2.39, color: "#000000", animate: true }
      : typeof item.letterbox === "object"
      ? {
          ratio: item.letterbox.ratio ?? 2.39,
          color: item.letterbox.color ?? "#000000",
          animate: item.letterbox.animate !== false,
        }
      : null;

  let barHeightPx = 0;
  if (letterboxCfg) {
    const visibleCinemaH = width / Math.max(1.33, letterboxCfg.ratio);
    const fullBar = Math.max(0, Math.round((height - visibleCinemaH) / 2));
    // Clamp on portrait 9:16 so bars frame cleanly without crushing vertical composition
    const targetBar = isLandscape ? fullBar : Math.min(fullBar, Math.round(height * 0.14));
    barHeightPx = letterboxCfg.animate
      ? Math.round(
          interpolate(frame, [0, 12], [0, targetBar], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        )
      : targetBar;
  }

  // Pip entrance spring & placement
  const pipEnter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const pipMarginX = isLandscape ? 44 : 32;
  const pipMarginY = (letterboxCfg ? barHeightPx + 24 : 36);
  const pipWidth = isLandscape ? Math.round(width * 0.28) : Math.round(width * 0.38);
  const pipHeight = isLandscape ? Math.round(pipWidth * 0.62) : Math.round(pipWidth * 1.25);

  const pipPosStyle: React.CSSProperties =
    splitMode === "pip_top_right"
      ? { top: pipMarginY, right: pipMarginX }
      : splitMode === "pip_top_left"
      ? { top: pipMarginY, left: pipMarginX }
      : splitMode === "pip_bottom_left"
      ? { bottom: pipMarginY + (item.subtitle || item.narration ? 140 : 0), left: pipMarginX }
      : { bottom: pipMarginY + (item.subtitle || item.narration ? 140 : 0), right: pipMarginX };

  const pillObj =
    typeof item.topPillBadge === "string"
      ? { text: item.topPillBadge, color: "#0f172a", accentColor: accent }
      : item.topPillBadge;

  const captionText = item.subtitle || item.narration;

  const coreFootage = (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        filter: gradeSpec.filter !== "none" ? gradeSpec.filter : undefined,
      }}
    >
      {isSplit ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: splitMode === "split_horizontal" ? "column" : "row",
            backgroundColor: "#000000",
          }}
        >
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <div
              style={{
                width: "100%",
                height: "100%",
                transform: cameraTransform,
                transformOrigin: "center center",
                willChange: "transform",
              }}
            >
              <SpeedRampedVideoLayer
                src={item.src}
                durationInFrames={durationInFrames}
                fps={fps}
                startFromSec={item.startFrom}
                playbackRate={item.playbackRate}
                speedRamp={item.speedRamp}
                fit={item.fit ?? "cover"}
                volume={item.volume ?? 1}
                muted={item.muted}
              />
            </div>
          </div>
          <div
            style={{
              width: splitMode === "split_vertical" ? 4 : "100%",
              height: splitMode === "split_horizontal" ? 4 : "100%",
              backgroundColor: accent,
              opacity: 0.85,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            {renderSecondaryMedia()}
            {item.secondaryLabel && (
              <div
                style={{
                  position: "absolute",
                  top: 18,
                  left: 18,
                  padding: "6px 14px",
                  borderRadius: 999,
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  border: `1.5px solid ${accent}`,
                  color: "#ffffff",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {item.secondaryLabel}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: cameraTransform,
            transformOrigin: "center center",
            willChange: "transform",
          }}
        >
          <SpeedRampedVideoLayer
            src={item.src}
            durationInFrames={durationInFrames}
            fps={fps}
            startFromSec={item.startFrom}
            playbackRate={item.playbackRate}
            speedRamp={item.speedRamp}
            fit={item.fit ?? "cover"}
            volume={item.volume ?? 1}
            muted={item.muted}
          />
        </div>
      )}

      {gradeSpec.wash && (
        <AbsoluteFill
          style={{
            background: gradeSpec.wash,
            opacity: 0.45,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden", backgroundColor: "#000000" }}>
      <ShotcraftCamera config={item.shotcraftCamera}>
        {coreFootage}
      </ShotcraftCamera>

      {isPip && (
        <div
          style={{
            position: "absolute",
            ...pipPosStyle,
            width: pipWidth,
            height: pipHeight,
            borderRadius: 22,
            overflow: "hidden",
            border: `3px solid ${accent}`,
            boxShadow: "0 18px 40px rgba(0, 0, 0, 0.55)",
            transform: `scale(${pipEnter})`,
            transformOrigin: "center center",
            zIndex: 28,
          }}
        >
          {renderSecondaryMedia()}
          {item.secondaryLabel && (
            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: 10,
                padding: "4px 12px",
                borderRadius: 999,
                backgroundColor: "rgba(15, 23, 42, 0.85)",
                color: "#ffffff",
                fontFamily: "'Inter', sans-serif",
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              {item.secondaryLabel}
            </div>
          )}
        </div>
      )}

      {item.vignette && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}

      {letterboxCfg && barHeightPx > 0 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: barHeightPx,
              backgroundColor: letterboxCfg.color,
              zIndex: 32,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: barHeightPx,
              backgroundColor: letterboxCfg.color,
              zIndex: 32,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {pillObj?.text && (
        <div
          style={{
            position: "absolute",
            top: letterboxCfg ? Math.max(barHeightPx + 18, 34) : 44,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: pillObj.color || "rgba(15, 23, 42, 0.88)",
            border: `2px solid ${pillObj.accentColor || accent}`,
            color: "#ffffff",
            fontFamily: "'Hind Siliguri', 'Inter', sans-serif",
            fontSize: isLandscape ? 24 : 26,
            fontWeight: 800,
            letterSpacing: "0.02em",
            boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
            zIndex: 45,
            whiteSpace: "nowrap",
          }}
        >
          {pillObj.text}
        </div>
      )}

      {item.badge && !pillObj?.text && (
        <div
          style={{
            position: "absolute",
            top: letterboxCfg ? Math.max(barHeightPx + 18, 34) : 42,
            left: 44,
            padding: "8px 18px",
            borderRadius: 12,
            backgroundColor: accent,
            color: "#090d16",
            fontFamily: "'Inter', sans-serif",
            fontSize: 20,
            fontWeight: 900,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            zIndex: 45,
          }}
        >
          {item.badge}
        </div>
      )}

      <CinemaVfxLayer
        item={item}
        durationInFrames={durationInFrames}
        barHeightPx={barHeightPx}
        accent={accent}
      />

      {item.kineticText && <KineticText config={item.kineticText} />}
      {item.markerHighlight && <MarkerHighlight config={item.markerHighlight} />}
      {item.countUp && <CountUpNumber config={item.countUp} />}
      {item.particleBurst && <ParticleBurst config={item.particleBurst} />}
      {item.interactiveCursor && <AnimatedCursor config={item.interactiveCursor} />}
      {item.audioVisualizer && <AudioVisualizer config={item.audioVisualizer} />}

      {captionText && (
        <SubtitlePill
          text={captionText}
          words={item.words}
          highlightWords={item.highlightWords}
          bottom={letterboxCfg ? Math.max(barHeightPx + 24, 70) : 75}
          durationInFrames={durationInFrames}
        />
      )}
    </AbsoluteFill>
  );
};
