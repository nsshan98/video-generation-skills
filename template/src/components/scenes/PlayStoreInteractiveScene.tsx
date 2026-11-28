import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface InteractivePhoneFloatingChip {
  label: string;
  value?: string;
  accentColor?: string;
  top: number;
  side?: "left" | "right";
  delayFrames?: number;
}

export interface InteractivePhoneConfig {
  imageSrc: string;
  /** Y offset in source image where raw phone frame begins (hides pre-baked top marketing text) */
  cropTop?: number;
  cropLeft?: number;
  /** Subtle animated inner screen zoom/pan */
  innerZoomFrom?: number;
  innerZoomTo?: number;
  innerPanY?: number;
  /** 3D entrance tilt in degrees */
  tiltYStart?: number;
  tiltYEnd?: number;
  tiltX?: number;
  accentColor?: string;
  /** Live typed badge/input simulation rendered over the screen */
  typedOverlay?: {
    text: string;
    prefix?: string;
    top: number;
    left?: number;
    width?: number;
    startFrame?: number;
    charsPerFrame?: number;
    dark?: boolean;
  };
  /** Animated touch ripple right on an interactive UI element */
  tapRipple?: {
    x: number;
    y: number;
    triggerFrame: number;
    label?: string;
  };
  /** Sweeping biometric / barcode / card scan laser */
  scanBeam?: {
    startFrame?: number;
    durationFrames?: number;
    topStart?: number;
    topEnd?: number;
  };
  /** Floating interactive glass callout pills */
  floatingChips?: InteractivePhoneFloatingChip[];
}

export interface PlayStoreMorphConfig {
  logoSrc?: string;
  appIconSrc: string;
  appName?: string;
  developerName?: string;
  rating?: string;
  downloads?: string;
  category?: string;
  accentColor?: string;
  /** Frame when Play prism icon begins morphing into full Google Play card */
  expandFrame?: number;
  /** Frame when user cursor clicks Install */
  installClickFrame?: number;
  /** Duration in frames of Installing 0% -> 100% animation */
  installDurationFrames?: number;
}

/** Crisp 4-color Google Play Prism SVG icon */
export const GooglePlayPrismIcon: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M7.6 4.7C7.1 5.2 6.8 6.0 6.8 7.0V41.0C6.8 42.0 7.1 42.8 7.6 43.3L7.8 43.5L26.9 24.4V24.0V23.6L7.8 4.5L7.6 4.7Z"
      fill="#4285F4"
    />
    <path
      d="M33.2 30.8L26.9 24.4V24.0V23.6L33.2 17.2L33.4 17.3L40.9 21.6C43.1 22.8 43.1 24.9 40.9 26.2L33.4 30.5L33.2 30.8Z"
      fill="#FBBC04"
    />
    <path
      d="M33.4 30.5L26.9 24.0L7.6 43.3C8.3 44.1 9.5 44.2 10.9 43.4L33.4 30.5Z"
      fill="#EA4335"
    />
    <path
      d="M33.4 17.3L10.9 4.6C9.5 3.8 8.3 3.9 7.6 4.7L26.9 24.0L33.4 17.3Z"
      fill="#34A853"
    />
  </svg>
);

export const InteractivePhoneShowcase: React.FC<{ config: InteractivePhoneConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = config.accentColor ?? "#25D366";

  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const phoneWidth = 716;
  const phoneHeight = 1368;
  const cropTop = config.cropTop ?? 526;
  const cropLeft = config.cropLeft ?? 182;

  const rotateY = interpolate(
    entrance,
    [0, 1],
    [config.tiltYStart ?? -14, config.tiltYEnd ?? 3]
  );
  const rotateX = interpolate(entrance, [0, 1], [config.tiltX ?? 8, 1.5]);
  const translateY = interpolate(entrance, [0, 1], [160, 0]);
  const gentleFloatY = Math.sin(frame * 0.08) * 7;

  const zoomFrom = config.innerZoomFrom ?? 1;
  const zoomTo = config.innerZoomTo ?? 1.05;
  const innerZoom = interpolate(frame, [0, Math.round(fps * 2.5)], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const innerPanY = config.innerPanY
    ? interpolate(frame, [10, Math.round(fps * 2.3)], [0, config.innerPanY], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Sweeping diagonal specular sheen across the phone screen
  const sheenX = interpolate(frame, [8, 52], [-420, 980], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        perspective: "1600px",
      }}
    >
      {/* Interactive 3D Floating Phone Container */}
      <div
        style={{
          position: "absolute",
          top: 472,
          left: "50%",
          width: phoneWidth,
          height: phoneHeight,
          transform: `translateX(-50%) translateY(${translateY + gentleFloatY}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${interpolate(entrance, [0, 1], [0.88, 1])})`,
          transformStyle: "preserve-3d",
          borderRadius: 58,
          overflow: "hidden",
          boxShadow: `0 36px 90px rgba(0,0,0,0.85), 0 0 55px ${accent}33, inset 0 0 0 2px rgba(255,255,255,0.16)`,
          backgroundColor: "#061009",
        }}
      >
        {/* Real Play Store App UI cleanly cropped from y >= cropTop */}
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${innerZoom}) translateY(${innerPanY}px)`,
            transformOrigin: "center 35%",
          }}
        >
          <Img
            src={staticFile(config.imageSrc)}
            style={{
              width: 1080,
              height: 1920,
              maxWidth: "none",
              marginTop: -cropTop,
              marginLeft: -cropLeft,
              display: "block",
            }}
          />
        </div>

        {/* Interactive Laser Scan Beam over Pass / Chart */}
        {config.scanBeam && (() => {
          const sbStart = config.scanBeam.startFrame ?? 12;
          const sbDur = config.scanBeam.durationFrames ?? 36;
          const sbProg = interpolate(frame, [sbStart, sbStart + sbDur], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (sbProg <= 0 || sbProg >= 1) return null;
          const yPos = interpolate(
            sbProg,
            [0, 1],
            [config.scanBeam.topStart ?? 160, config.scanBeam.topEnd ?? 720]
          );
          return (
            <div
              style={{
                position: "absolute",
                left: 24,
                right: 24,
                top: yPos,
                height: 6,
                borderRadius: 99,
                background: `linear-gradient(90deg, transparent, ${accent}, #ffffff, ${accent}, transparent)`,
                boxShadow: `0 0 28px ${accent}, 0 0 60px ${accent}`,
                zIndex: 25,
              }}
            />
          );
        })()}

        {/* Simulated Live Typing Inside Input Field */}
        {config.typedOverlay && (() => {
          const to = config.typedOverlay;
          const startF = to.startFrame ?? 12;
          const cps = to.charsPerFrame ?? 0.65;
          const typedCount = Math.min(
            to.text.length,
            Math.max(0, Math.floor((frame - startF) * cps))
          );
          const visibleText = to.text.slice(0, typedCount);
          const showCaret = frame >= startF && Math.floor(frame / 8) % 2 === 0;
          return (
            <div
              style={{
                position: "absolute",
                top: to.top,
                left: to.left ?? 82,
                width: to.width ?? 550,
                padding: "16px 22px",
                borderRadius: 16,
                backgroundColor: to.dark ? "#0A140E" : "#FFFFFF",
                border: `2.5px solid ${accent}`,
                boxShadow: `0 10px 28px rgba(0,0,0,0.22), 0 0 22px ${accent}44`,
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontFamily: "'Inter', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                color: to.dark ? "#FFFFFF" : "#0F172A",
                zIndex: 30,
              }}
            >
              {to.prefix && (
                <span
                  style={{
                    color: to.dark ? "#94A3B8" : "#475569",
                    borderRight: "2px solid rgba(148,163,184,0.4)",
                    paddingRight: 14,
                  }}
                >
                  {to.prefix}
                </span>
              )}
              <span>{visibleText}</span>
              {showCaret && (
                <span
                  style={{
                    display: "inline-block",
                    width: 3,
                    height: 30,
                    backgroundColor: accent,
                    marginLeft: -8,
                  }}
                />
              )}
            </div>
          );
        })()}

        {/* Diagonal Specular Glass Reflection Sweep */}
        <div
          style={{
            position: "absolute",
            top: -120,
            left: sheenX,
            width: 240,
            height: 1700,
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.16) 50%, transparent 100%)",
            transform: "rotate(12deg)",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      </div>

      {/* Interactive Tap Ripple (on whole scene coordinates, synced to click/tap frame) */}
      {config.tapRipple && (() => {
        const tf = config.tapRipple.triggerFrame;
        if (frame < tf || frame > tf + 28) return null;
        const p = interpolate(frame, [tf, tf + 28], [0, 1], { extrapolateRight: "clamp" });
        const size = interpolate(p, [0, 1], [24, 190]);
        const op = interpolate(p, [0, 0.25, 1], [0.95, 0.85, 0]);
        return (
          <div
            style={{
              position: "absolute",
              left: config.tapRipple.x,
              top: config.tapRipple.y,
              width: size,
              height: size,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              border: `5px solid ${accent}`,
              backgroundColor: `${accent}33`,
              opacity: op,
              boxShadow: `0 0 32px ${accent}`,
              zIndex: 45,
            }}
          />
        );
      })()}

      {/* Interactive Floating UI Callout Chips */}
      {config.floatingChips?.map((chip, idx) => {
        const chipDelay = chip.delayFrames ?? 18 + idx * 10;
        const chipSpring = spring({
          frame: Math.max(0, frame - chipDelay),
          fps,
          config: { damping: 12, stiffness: 150 },
        });
        const isLeft = chip.side !== "right";
        const slideX = interpolate(chipSpring, [0, 1], [isLeft ? -60 : 60, 0]);
        const chipColor = chip.accentColor ?? accent;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: chip.top,
              ...(isLeft ? { left: 48 } : { right: 48 }),
              transform: `translateX(${slideX}px) scale(${chipSpring})`,
              opacity: chipSpring,
              backgroundColor: "rgba(10, 20, 14, 0.92)",
              border: `2px solid ${chipColor}`,
              borderRadius: 20,
              padding: "14px 22px",
              boxShadow: `0 16px 40px rgba(0,0,0,0.75), 0 0 26px ${chipColor}44`,
              backdropFilter: "blur(12px)",
              zIndex: 42,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <span
              style={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: chipColor,
                textTransform: "uppercase",
              }}
            >
              {chip.label}
            </span>
            {chip.value && (
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                {chip.value}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Finale Interactive Scene: Google Play Icon -> Expanding Play Store Card -> Install Progress -> Installed */
export const PlayStoreMorphFinale: React.FC<{ config: PlayStoreMorphConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = config.accentColor ?? "#25D366";

  const expandFrame = config.expandFrame ?? 24;
  const clickFrame = config.installClickFrame ?? 70;
  const installDur = config.installDurationFrames ?? 34;
  const doneFrame = clickFrame + installDur;

  const iconIntro = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const iconRotate = interpolate(iconIntro, [0, 1], [-45, 0]);

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  // Morph 0 -> 1: compact Google Play prism square -> Full Play Store App Card
  const morphSpring = spring({
    frame: Math.max(0, frame - expandFrame),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const cardWidth = interpolate(morphSpring, [0, 1], [190, 880]);
  const cardHeight = interpolate(morphSpring, [0, 1], [190, 560]);
  const cardRadius = interpolate(morphSpring, [0, 1], [46, 36]);
  const cardTop = interpolate(morphSpring, [0, 1], [860, 740]);

  // Move prism icon from center of pill to top-left Play Store header badge
  const prismScale = interpolate(morphSpring, [0, 1], [1.18, 0.42]);
  const prismLeft = interpolate(morphSpring, [0, 1], [50, 9]); // percent
  const prismTop = interpolate(morphSpring, [0, 1], [50, 10]); // percent

  // Install flow states
  const isInstalling = frame >= clickFrame + 2 && frame < doneFrame;
  const isInstalled = frame >= doneFrame;
  const installProgress = isInstalling
    ? interpolate(frame, [clickFrame + 2, doneFrame], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : isInstalled
    ? 100
    : 0;

  const btnBounce =
    frame >= clickFrame && frame < clickFrame + 12
      ? interpolate(frame - clickFrame, [0, 4, 12], [1, 0.92, 1.03], { extrapolateRight: "clamp" })
      : 1;

  const contentFade = interpolate(morphSpring, [0.35, 0.95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Circular ring stroke dash for app icon install feedback
  const ringCircumference = 2 * Math.PI * 76;
  const ringOffset = ringCircumference * (1 - installProgress / 100);

  return (
    <AbsoluteContainer>
      {/* Brand Wordmark at Top */}
      {config.logoSrc && (
        <div
          style={{
            position: "absolute",
            top: 190,
            left: "50%",
            transform: `translateX(-50%) scale(${logoSpring})`,
            opacity: logoSpring,
            zIndex: 15,
          }}
        >
          <Img
            src={staticFile(config.logoSrc)}
            style={{
              maxWidth: 520,
              maxHeight: 165,
              objectFit: "contain",
              filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.85))",
            }}
          />
        </div>
      )}

      {/* Morphing Play Icon -> Full Google Play Store Listing Card */}
      <div
        style={{
          position: "absolute",
          top: cardTop,
          left: "50%",
          width: cardWidth,
          height: cardHeight,
          transform: `translateX(-50%) scale(${iconIntro}) rotate(${interpolate(
            morphSpring,
            [0, 1],
            [iconRotate, 0]
          )}deg)`,
          borderRadius: cardRadius,
          backgroundColor: "rgba(12, 22, 16, 0.94)",
          border: `3px solid ${isInstalled ? accent : "rgba(255,255,255,0.2)"}`,
          boxShadow: isInstalled
            ? `0 28px 90px rgba(0,0,0,0.85), 0 0 65px ${accent}55`
            : `0 28px 80px rgba(0,0,0,0.8), 0 0 40px ${accent}25`,
          overflow: "hidden",
          zIndex: 20,
        }}
      >
        {/* Morphing Google Play Prism Icon */}
        <div
          style={{
            position: "absolute",
            left: `${prismLeft}%`,
            top: `${prismTop}%`,
            transform: `translate(-50%, -50%) scale(${prismScale})`,
            transformOrigin: "center center",
            zIndex: 5,
          }}
        >
          <GooglePlayPrismIcon size={92} />
        </div>

        {/* Play Store Header Label fading in once morphed */}
        <div
          style={{
            position: "absolute",
            top: 32,
            left: 112,
            right: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: contentFade,
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#E2E8F0",
              letterSpacing: "0.01em",
            }}
          >
            Google Play
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: accent,
              backgroundColor: "rgba(37, 211, 102, 0.14)",
              padding: "6px 16px",
              borderRadius: 999,
              border: `1px solid ${accent}66`,
            }}
          >
            ✓ Play Protect
          </span>
        </div>

        {/* Full Store Listing Body */}
        <div
          style={{
            position: "absolute",
            top: 108,
            left: 44,
            right: 44,
            bottom: 42,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: contentFade,
            transform: `translateY(${interpolate(contentFade, [0, 1], [18, 0])}px)`,
          }}
        >
          {/* App Icon + Title + Meta */}
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <div style={{ position: "relative", width: 158, height: 158, flexShrink: 0 }}>
              {/* Live Circular Progress Ring during install */}
              {(isInstalling || isInstalled) && (
                <svg
                  width={158}
                  height={158}
                  viewBox="0 0 164 164"
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: "rotate(-90deg)",
                  }}
                >
                  <circle
                    cx={82}
                    cy={82}
                    r={76}
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={7}
                    fill="none"
                  />
                  <circle
                    cx={82}
                    cy={82}
                    r={76}
                    stroke={accent}
                    strokeWidth={7}
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
              )}
              <Img
                src={staticFile(config.appIconSrc)}
                style={{
                  width: 132,
                  height: 132,
                  borderRadius: 30,
                  position: "absolute",
                  top: 13,
                  left: 13,
                  objectFit: "cover",
                  boxShadow: "0 10px 26px rgba(0,0,0,0.5)",
                  transform: `scale(${isInstalling ? 0.9 : 1})`,
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontSize: 44, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>
                {config.appName ?? "Pure Fitness"}
              </span>
              <span style={{ fontSize: 25, fontWeight: 700, color: accent }}>
                {config.developerName ?? "Pure Fitness Official"}
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  marginTop: 8,
                  color: "#CBD5E1",
                  fontSize: 23,
                  fontWeight: 700,
                }}
              >
                <span>{config.rating ?? "4.9 ★"}</span>
                <span style={{ opacity: 0.35 }}>•</span>
                <span>{config.category ?? "Health & Fitness"}</span>
                <span style={{ opacity: 0.35 }}>•</span>
                <span style={{ color: "#FFFFFF" }}>FREE</span>
              </div>
            </div>
          </div>

          {/* Interactive Install -> Progress -> Open Button */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 86,
              borderRadius: 999,
              overflow: "hidden",
              transform: `scale(${btnBounce})`,
              background: isInstalling
                ? "rgba(255,255,255,0.08)"
                : isInstalled
                ? `linear-gradient(135deg, ${accent}, #16A34A)`
                : "linear-gradient(135deg, #01875F, #25D366)",
              border: isInstalling ? `2px solid ${accent}` : "2px solid rgba(255,255,255,0.28)",
              boxShadow: isInstalled
                ? `0 0 42px ${accent}99`
                : "0 12px 30px rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isInstalling && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${installProgress}%`,
                  background: `linear-gradient(90deg, #01875F, ${accent})`,
                }}
              />
            )}
            <span
              style={{
                position: "relative",
                zIndex: 2,
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: "0.03em",
                color: isInstalling ? "#FFFFFF" : "#050A07",
              }}
            >
              {isInstalled
                ? "✓ INSTALLED • OPEN APP"
                : isInstalling
                ? `Installing... ${Math.round(installProgress)}%`
                : "Install"}
            </span>
          </div>
        </div>
      </div>
    </AbsoluteContainer>
  );
};

const AbsoluteContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{children}</div>
);

export interface InteractiveBentoConfig {
  accentColor?: string;
  secondaryColor?: string;
  top?: number;
  logoSrc?: string;
}

/** Apple-Style Interactive Bento Feature Ecosystem for Scene 9 */
export const InteractiveBentoShowcase: React.FC<{ config?: InteractiveBentoConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = config?.accentColor ?? "#25D366";
  const lime = config?.secondaryColor ?? "#A3E635";
  const topPos = config?.top ?? 445;

  // Staggered card springs
  const s0 = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const s1 = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 130 } });
  const s2 = spring({ frame: Math.max(0, frame - 11), fps, config: { damping: 14, stiffness: 130 } });
  const s3 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 130 } });

  // Active tile spotlight rotation across extended 4.2s Bento scene
  const activeTile = frame < 28 ? 0 : frame < 56 ? 1 : frame < 88 ? 2 : 3;

  // Card 1: 1RM CountUp + Area Curve Growth + Active PPL Chip
  const weightKg = Math.round(interpolate(frame, [6, 54], [60, 145], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const chartDraw = interpolate(frame, [8, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const activeSplit = Math.floor(frame / 22) % 3;

  // Card 2: Biometric Fingerprint Scan -> Unlocked
  const scanY = interpolate(frame, [12, 46], [18, 98], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isUnlocked = frame >= 48;

  // Card 3: FloorCue Live Music Bars + Upvote Pop + EN/বাং Toggle
  const queueVotes = frame >= 68 ? 24 : 23;
  const votePop = frame >= 66 && frame <= 96 ? spring({ frame: frame - 66, fps, config: { damping: 10, stiffness: 180 } }) : 0;
  const isEn = frame >= 40;
  const discRot = frame * 4.5;

  // Card 4: Membership Ring Progress + Pass Shimmer
  const passShimmerX = interpolate(frame, [42, 98], [-260, 960], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const daysLeft = Math.round(interpolate(frame, [18, 82], [180, 363], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const cardStyle = (spr: number, isFocused: boolean): React.CSSProperties => ({
    background: isFocused
      ? "linear-gradient(155deg, rgba(16, 36, 24, 0.96), rgba(8, 18, 12, 0.96))"
      : "linear-gradient(155deg, rgba(12, 24, 17, 0.94), rgba(6, 12, 9, 0.95))",
    border: `2px solid ${isFocused ? accent : "rgba(37, 211, 102, 0.28)"}`,
    borderRadius: 30,
    padding: "26px 28px",
    boxShadow: isFocused
      ? `0 20px 50px rgba(0,0,0,0.75), 0 0 36px ${accent}38, inset 0 1px 0 rgba(255,255,255,0.14)`
      : "0 18px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
    transform: `translateY(${(1 - spr) * 28}px) scale(${(0.92 + spr * 0.08) * (isFocused ? 1.015 : 1)})`,
    opacity: spr,
    position: "relative",
    overflow: "hidden",
    boxSizing: "border-box",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: "translateX(-50%)",
        width: 940,
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 20,
        zIndex: 32,
        pointerEvents: "none",
        fontFamily: "'Hind Siliguri', 'Inter', sans-serif",
      }}
    >
      {/* TILE 1: Interactive Training & Strength Arc (Span 2) */}
      <div style={{ ...cardStyle(s0, activeTile === 0), gridColumn: "span 2", height: 315, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: accent, letterSpacing: "0.06em" }}>01 • STRENGTH ARC</span>
            <span style={{ backgroundColor: `${accent}22`, color: accent, fontSize: 14, fontWeight: 800, padding: "3px 10px", borderRadius: 999 }}>
              ↑ +24% VOL
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 10, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontSize: 66, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>{weightKg}</span>
            <span style={{ fontSize: 28, fontWeight: 800, color: accent }}>KG PEAK 1RM</span>
          </div>

          {/* Interactive PPL Split Selector Pills */}
          <div style={{ display: "flex", gap: 10 }}>
            {["PUSH", "PULL", "LEGS"].map((lbl, idx) => {
              const on = activeSplit === idx;
              return (
                <div
                  key={lbl}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    fontSize: 17,
                    fontWeight: 900,
                    backgroundColor: on ? accent : "rgba(255,255,255,0.06)",
                    color: on ? "#050A07" : "#94A3B8",
                    border: `1.5px solid ${on ? accent : "rgba(255,255,255,0.12)"}`,
                    boxShadow: on ? `0 0 18px ${accent}66` : "none",
                  }}
                >
                  {lbl}
                </div>
              );
            })}
          </div>
        </div>

        {/* Smooth Curved SVG Area Chart with Animated Peak Dot */}
        <div style={{ width: 370, height: 220, backgroundColor: "rgba(0,0,0,0.28)", borderRadius: 22, padding: 18, border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "flex-end" }}>
          <svg width="100%" height="100%" viewBox="0 0 320 170" style={{ overflow: "visible" }}>
            <defs>
              <linearGradient id="arcFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
              </linearGradient>
              <clipPath id="arcReveal">
                <rect x="0" y="0" width={320 * chartDraw} height="180" />
              </clipPath>
            </defs>
            {/* Reference dashed grid */}
            <line x1="0" y1="45" x2="320" y2="45" stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
            <line x1="0" y1="105" x2="320" y2="105" stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
            <g clipPath="url(#arcReveal)">
              <path
                d="M 8 145 C 65 138, 105 95, 155 88 C 210 80, 250 42, 308 18 L 308 165 L 8 165 Z"
                fill="url(#arcFill)"
              />
              <path
                d="M 8 145 C 65 138, 105 95, 155 88 C 210 80, 250 42, 308 18"
                fill="none"
                stroke={accent}
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
            {/* Glowing Peak Indicator */}
            <circle
              cx={8 + 300 * chartDraw}
              cy={interpolate(chartDraw, [0, 0.5, 1], [145, 88, 18])}
              r="9"
              fill="#FFFFFF"
              stroke={accent}
              strokeWidth="4"
            />
          </svg>
        </div>
      </div>

      {/* TILE 2: Live Fingerprint Biometric Gate Access */}
      <div style={{ ...cardStyle(s1, activeTile === 1), height: 340, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 18, fontWeight: 800, color: accent, letterSpacing: "0.05em" }}>02 • GATE ACCESS</span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 900,
              padding: "4px 12px",
              borderRadius: 999,
              backgroundColor: isUnlocked ? accent : "rgba(255,255,255,0.08)",
              color: isUnlocked ? "#050A07" : "#CBD5E1",
            }}
          >
            {isUnlocked ? "✓ UNLOCKED" : "SCANNING..."}
          </span>
        </div>

        {/* Interactive Biometric Scanner */}
        <div style={{ position: "relative", width: 128, height: 128, margin: "0 auto", borderRadius: "50%", backgroundColor: "rgba(37,211,102,0.08)", border: `2px solid ${isUnlocked ? accent : "rgba(37,211,102,0.35)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isUnlocked ? `0 0 32px ${accent}55` : "none" }}>
          <svg width="78" height="78" viewBox="0 0 64 64" fill="none">
            <path d="M32 10C20 10 12 19 12 31" stroke={isUnlocked ? accent : "#94A3B8"} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M52 31C52 19 44 10 32 10" stroke={isUnlocked ? accent : "#94A3B8"} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M18 32C18 23 24 17 32 17C40 17 46 23 46 32C46 42 42 48 36 52" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M24 33C24 27 27.5 23 32 23C36.5 23 40 27 40 33C40 40 36 45 30 49" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M31 31V41C31 44 28 48 24 51" stroke={lime} strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          {!isUnlocked && (
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: `${scanY}%`,
                height: 4,
                borderRadius: 99,
                backgroundColor: accent,
                boxShadow: `0 0 18px ${accent}`,
              }}
            />
          )}
        </div>

        <div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
            {isUnlocked ? "Door Open • 0.3s" : "Touch & Enter"}
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#94A3B8" }}>Biometric Consistency Sync</div>
        </div>
      </div>

      {/* TILE 3: Interactive FloorCue Live Music & Language Toggle */}
      <div style={{ ...cardStyle(s2, activeTile === 2), height: 340, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 18, fontWeight: 800, color: lime, letterSpacing: "0.05em" }}>03 • FLOORCUE</span>
          {/* Animated Bilingual Switch */}
          <div style={{ display: "flex", alignItems: "center", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 999, padding: 3, gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 800, padding: "2px 9px", borderRadius: 999, backgroundColor: !isEn ? accent : "transparent", color: !isEn ? "#050A07" : "#94A3B8" }}>বাং</span>
            <span style={{ fontSize: 13, fontWeight: 800, padding: "2px 9px", borderRadius: 999, backgroundColor: isEn ? accent : "transparent", color: isEn ? "#050A07" : "#94A3B8" }}>EN</span>
          </div>
        </div>

        {/* Spinning Disc + Live Animated Equalizer */}
        <div style={{ display: "flex", alignItems: "center", gap: 18, backgroundColor: "rgba(0,0,0,0.3)", padding: "14px 16px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: `conic-gradient(from ${discRot}deg, ${accent}, #0F172A, ${lime}, #0F172A)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: "#061009", border: `2px solid ${accent}` }} />
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 52, flex: 1 }}>
            {[0.4, 0.85, 0.6, 1.0, 0.72, 0.92, 0.5, 0.8].map((amp, bIdx) => {
              const h = 14 + Math.abs(Math.sin(frame * 0.28 + bIdx * 0.9)) * 38 * amp;
              return (
                <div
                  key={bIdx}
                  style={{
                    flex: 1,
                    height: h,
                    borderRadius: 99,
                    background: bIdx % 2 === 0 ? accent : lime,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Interactive Queue Vote */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>Request Track</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#94A3B8" }}>Gym Floor Live Queue</div>
          </div>
          <div style={{ position: "relative", backgroundColor: "rgba(37, 211, 102, 0.16)", border: `1.5px solid ${accent}`, padding: "8px 16px", borderRadius: 999, color: accent, fontSize: 20, fontWeight: 900 }}>
            ▲ {queueVotes}
            {votePop > 0 && (
              <span style={{ position: "absolute", top: -24 * votePop, right: 6, color: lime, fontSize: 18, fontWeight: 900, opacity: 1 - votePop * 0.5 }}>
                +1
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TILE 4: Live Annual Digital Pass & Instant Billing (Span 2) */}
      <div style={{ ...cardStyle(s3, activeTile === 3), gridColumn: "span 2", height: 270, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
        {/* Specular shimmer passing over digital membership card */}
        <div
          style={{
            position: "absolute",
            top: -40,
            left: passShimmerX,
            width: 160,
            height: 360,
            background: "linear-gradient(105deg, transparent, rgba(37,211,102,0.18), transparent)",
            transform: "rotate(14deg)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: accent, letterSpacing: "0.06em" }}>04 • DIGITAL PASS & BILLING</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, backgroundColor: "rgba(37,211,102,0.16)", border: `1px solid ${accent}`, color: accent, fontSize: 14, fontWeight: 900, padding: "3px 12px", borderRadius: 999 }}>
              ● ACTIVE
            </span>
          </div>
          <div>
            <div style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>Annual Membership</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#94A3B8", marginTop: 4 }}>Instant Online + Reception Receipts • ৳15,000 Paid ✓</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: lime }}>AUTO-SYNCED 24/7</span>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>•</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#CBD5E1" }}>Zero Paperwork</span>
          </div>
        </div>

        {/* Circular Days Left Countdown Badge */}
        <div style={{ position: "relative", width: 170, height: 170, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
          <svg width="170" height="170" viewBox="0 0 170 170" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
            <circle cx="85" cy="85" r="72" stroke="rgba(255,255,255,0.1)" strokeWidth="10" fill="none" />
            <circle
              cx="85"
              cy="85"
              r="72"
              stroke={accent}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={2 * Math.PI * 72}
              strokeDashoffset={2 * Math.PI * 72 * (1 - daysLeft / 365)}
            />
          </svg>
          <span style={{ fontSize: 44, fontWeight: 900, color: "#FFFFFF", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{daysLeft}</span>
          <span style={{ fontSize: 15, fontWeight: 800, color: accent, letterSpacing: "0.06em" }}>DAYS LEFT</span>
        </div>
      </div>
    </div>
  );
};

