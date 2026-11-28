import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  PushpinNote,
  AngledSticker,
  TopHookCard,
  SubtitlePill,
  SpeechCalloutBubble,
  AnimatedIconOverlay,
  ContextIconType,
  MarkerHighlight,
  TornPaperCard,
  TornPaperQuoteBanner,
  StickyHookBanner,
  CyberHudOverlay,
  KineticText,
} from "../overlays";
import {
  AnimatedCursor,
  CountUpNumber,
  ParticleBurst,
  TravelerGuide,
  ContinuousMorphContainer,
  DeviceMockup,
  ShotcraftCamera,
  InteractiveEffectsLayer,
} from "../interactive";
import { DynamicCharacter, MascotRobot } from "../characters";
import { SceneBackground } from "./SceneBackground";
import { ScenePropRenderer } from "./ScenePropRenderer";
import {
  AnimatedSceneConfig,
  BackgroundTheme,
  CameraMotion,
  CameraShot,
  EmotionEffect,
  HookCardConfig,
  LightingMood,
  MetaphorConfig,
  PinNoteConfig,
  PoseTransition,
  ScenePropConfig,
  StickerConfig,
} from "./sceneTypes";
import { CharacterPose } from "../characters/characterPresets";

export interface AnimatedStorySceneProps {
  sceneIndex: number;
  subtitle: string;
  narration?: string;
  words?: Array<{ word: string; start: number; end: number }>;
  durationInFrames?: number;
  highlightWords?: string[];
  character?: string;
  characterOverrides?: Record<string, any>;
  characterPose?: CharacterPose;
  characterPoses?: Array<{
    pose: CharacterPose;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  characterPosition?: "center" | "left" | "right";
  secondaryCharacter?: string;
  secondaryOverrides?: Record<string, any>;
  secondaryPose?: CharacterPose;
  secondaryPoses?: Array<{
    pose: CharacterPose;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  secondaryPosition?: "center" | "left" | "right";
  tertiaryCharacter?: string;
  tertiaryOverrides?: Record<string, any>;
  tertiaryPose?: CharacterPose;
  tertiaryPoses?: Array<{
    pose: CharacterPose;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  tertiaryPosition?: "center" | "left" | "right";
  crowd?: "shoppers" | "office_team" | "village_crowd" | "classroom_students" | "none";
  backgroundTheme?: BackgroundTheme;
  pinNote?: PinNoteConfig;
  sticker?: StickerConfig;
  prop?: ScenePropConfig;
  hookCard?: HookCardConfig;
  metaphor?: MetaphorConfig;
  rackFocus?: boolean;
  // Dynamic Speech Callouts & Animated Icons
  speechBubble?: {
    text: string;
    speakerPosition?: "left" | "right" | "center";
    type?: "speech" | "thought" | "shout";
    top?: number;
    highlightText?: string;
    speakerName?: string;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  };
  speechBubbles?: Array<{
    text: string;
    speakerPosition?: "left" | "right" | "center";
    type?: "speech" | "thought" | "shout";
    top?: number;
    highlightText?: string;
    speakerName?: string;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  contextIcon?: {
    icon: ContextIconType;
    position?: { x: number; y: number };
    size?: number;
    animation?: "pop" | "float" | "pulse";
    label?: string;
  };
  screenShake?: boolean;
  interactiveCursor?: any;
  countUp?: any;
  particleBurst?: any;
  markerHighlight?: any;
  tornPaperCard?: any;
  oneTakeTransition?: any;
  cameraAngle?: any;
  parallax?: boolean;
  cameraMotion?: CameraMotion;
  cameraShot?: CameraShot;
  jumpCutZoom?: "normal" | "alt_107" | "punch_115";
  poseSequence?: PoseTransition[];
  secondaryPoseSequence?: PoseTransition[];
  emotionEffect?: EmotionEffect;
  secondaryEmotionEffect?: EmotionEffect;
  walkIn?: "none" | "left" | "right";
  lightingMood?: LightingMood;
  tornPaperQuote?: any;
  stickyHook?: any;
  dialogueStyle?: "speech_bubble" | "torn_paper" | "quote_banner";
  brandingBadge?: {
    logo?: string;
    brandName?: string;
    subtext?: string;
    accentColor?: string;
    start?: number;
    duration?: number;
  };
  mascot?: boolean;
  characterBadge?: string;
  secondaryBadge?: string;
  topPillBadge?: {
    icon?: string;
    text: string;
    color?: string;
    start?: number;
    duration?: number;
  };
  cyberHud?: any;
  kineticText?: any;
  traveler?: any;
  continuousMorph?: any;
  deviceMockup?: any;
  bpm?: number;
  shotcraftCamera?: any;
  audioVisualizer?: any;
  lottie?: any;
  pollCard?: any;
  bentoShowcase?: any;
  codeShowcase?: any;
  mapPin?: any;
  whiteboard?: any;
  diagram?: any;
  audiogram?: any;
}

export const AnimatedStoryScene: React.FC<AnimatedStorySceneProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;

  // 1. Resolve Active Dialogue Bubble for this exact frame:
  // When multiple dialogue lines or timed bubbles exist, pick the one matching the current frame.
  const allBubbles =
    props.speechBubbles && props.speechBubbles.length > 0
      ? props.speechBubbles
      : props.speechBubble
        ? [props.speechBubble]
        : [];

  let activeBubble: any = null;
  let bubbleLocalFrame = 0;

  for (const b of allBubbles) {
    const bStart =
      b.startFrame ??
      (b.start !== undefined ? Math.round(b.start * fps) : 0);
    const bDuration =
      b.durationFrames ??
      (b.duration !== undefined
        ? Math.round(b.duration * fps)
        : (props.durationInFrames ?? 999999));

    if (frame >= bStart && frame < bStart + bDuration) {
      activeBubble = b;
      bubbleLocalFrame = frame - bStart;
      break;
    }
  }

  // 1.1 At-A-Glance Timed Pose Resolution (Micro-Action Beats & Dynamic Choreography):
  let activePrimaryPose: CharacterPose = props.characterPose || "standing";
  if (props.poseSequence && props.poseSequence.length > 0) {
    for (const step of props.poseSequence) {
      const stepStartSec = step.atSecond ?? (step.atFrame !== undefined ? step.atFrame / fps : 0);
      const stepFrame = step.atFrame ?? Math.round(stepStartSec * fps);
      if (frame >= stepFrame) {
        activePrimaryPose = step.pose;
      }
    }
  } else if (props.characterPoses && props.characterPoses.length > 0) {
    let matched = false;
    for (const p of props.characterPoses) {
      const pStart = p.startFrame ?? (p.start !== undefined ? Math.round(p.start * fps) : 0);
      const pDuration = p.durationFrames ?? (p.duration !== undefined ? Math.round(p.duration * fps) : 99999);
      if (frame >= pStart && frame < pStart + pDuration) {
        activePrimaryPose = p.pose;
        matched = true;
        break;
      }
    }
    if (!matched) {
      activePrimaryPose = props.characterPose || "standing";
    }
  } else if (
    props.characterPose === "searching_inventory" ||
    props.characterPose === "holding_shirt" ||
    props.characterPose === "checking_khata"
  ) {
    // Failsafe auto-timeout: if no keyframes given, action pose expires after 3.0 seconds (~90 frames)
    if (frame > Math.round(fps * 3.0)) {
      activePrimaryPose = "standing";
    }
  }

  let activeSecondaryPose: CharacterPose = props.secondaryPose || "standing";
  if (props.secondaryPoseSequence && props.secondaryPoseSequence.length > 0) {
    for (const step of props.secondaryPoseSequence) {
      const stepStartSec = step.atSecond ?? (step.atFrame !== undefined ? step.atFrame / fps : 0);
      const stepFrame = step.atFrame ?? Math.round(stepStartSec * fps);
      if (frame >= stepFrame) {
        activeSecondaryPose = step.pose;
      }
    }
  } else if (props.secondaryPoses && props.secondaryPoses.length > 0) {
    let matched = false;
    for (const p of props.secondaryPoses) {
      const pStart = p.startFrame ?? (p.start !== undefined ? Math.round(p.start * fps) : 0);
      const pDuration = p.durationFrames ?? (p.duration !== undefined ? Math.round(p.duration * fps) : 99999);
      if (frame >= pStart && frame < pStart + pDuration) {
        activeSecondaryPose = p.pose;
        matched = true;
        break;
      }
    }
    if (!matched) {
      activeSecondaryPose = props.secondaryPose || "standing";
    }
  } else if (
    props.secondaryPose === "searching_inventory" ||
    props.secondaryPose === "holding_shirt"
  ) {
    // Failsafe auto-timeout: if no keyframes given, action pose expires after 3.0 seconds (~90 frames)
    if (frame > Math.round(fps * 3.0)) {
      activeSecondaryPose = "concerned";
    }
  }

  let activeTertiaryPose: CharacterPose = props.tertiaryPose || "standing";
  if (props.tertiaryPoses && props.tertiaryPoses.length > 0) {
    let matched = false;
    for (const p of props.tertiaryPoses) {
      const pStart = p.startFrame ?? (p.start !== undefined ? Math.round(p.start * fps) : 0);
      const pDuration = p.durationFrames ?? (p.duration !== undefined ? Math.round(p.duration * fps) : 99999);
      if (frame >= pStart && frame < pStart + pDuration) {
        activeTertiaryPose = p.pose;
        matched = true;
        break;
      }
    }
    if (!matched) {
      activeTertiaryPose = props.tertiaryPose || "standing";
    }
  }

  // Dynamic camera: slow continuous cinematic zoom-in across the full scene duration
  const totalFrames = props.durationInFrames || 300;
  const baseCameraZoom = interpolate(frame, [0, totalFrames], [1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Dynamic camera punch on active dialogue
  const punchZoom = activeBubble ? 1.05 : 1.0;

  // Director Camera Motions (slow_push, slow_pull, dramatic_zoom, pan_left, pan_right)
  let motionZoom = 1.0;
  let cinematicPanX = 0;
  let cinematicPanY = 0;

  if (props.cameraMotion === "slow_push") {
    motionZoom = interpolate(frame, [0, totalFrames], [1.0, 1.15], {
      extrapolateRight: "clamp",
    });
  } else if (props.cameraMotion === "slow_pull") {
    motionZoom = interpolate(frame, [0, totalFrames], [1.14, 1.0], {
      extrapolateRight: "clamp",
    });
  } else if (props.cameraMotion === "dramatic_zoom") {
    motionZoom = interpolate(frame, [0, Math.min(24, totalFrames)], [1.0, 1.28], {
      extrapolateRight: "clamp",
    });
  } else if (props.cameraMotion === "pan_left") {
    cinematicPanX = interpolate(frame, [0, totalFrames], [45, -45], {
      extrapolateRight: "clamp",
    });
  } else if (props.cameraMotion === "pan_right") {
    cinematicPanX = interpolate(frame, [0, totalFrames], [-45, 45], {
      extrapolateRight: "clamp",
    });
  } else if (props.cameraMotion === "organic_handheld") {
    const t = frame / fps;
    motionZoom = 1.03;
    cinematicPanX = noise2D("camX", t * 0.45, 0) * 18;
    cinematicPanY = noise2D("camY", 0, t * 0.45) * 14;
  }

  // Camera Shot Framing (wide / medium / close_up)
  let shotScale = 1.0;
  let shotOffsetY = 0;
  if (props.cameraShot === "close_up") {
    // Dramatic chest & facial close-up punch (emotion emphasis like Bulbul Islam)
    shotScale = 1.38;
    shotOffsetY = isLandscape ? 120 : 220;
  } else if (props.cameraShot === "wide") {
    shotScale = 0.92;
  }

  // Jump-Cut Camera Framing (vlog-pacing alternation & punchline framing)
  let jumpCutScale = 1.0;
  if (props.jumpCutZoom === "alt_107") {
    jumpCutScale = 1.075;
  } else if (props.jumpCutZoom === "punch_115") {
    jumpCutScale = 1.15;
  }

  let cameraScale = baseCameraZoom * punchZoom * motionZoom * shotScale * jumpCutScale;

  // Character walk-in entry animation
  let walkXOffset = 0;
  if (props.walkIn === "left") {
    const walkProgress = interpolate(frame, [0, Math.min(36, totalFrames)], [0, 1], {
      extrapolateRight: "clamp",
    });
    walkXOffset = (1 - walkProgress) * -260;
  } else if (props.walkIn === "right") {
    const walkProgress = interpolate(frame, [0, Math.min(36, totalFrames)], [0, 1], {
      extrapolateRight: "clamp",
    });
    walkXOffset = (1 - walkProgress) * 260;
  }

  // One-Take Continuous Zoom Transition (feitangyuan/onetake)
  let oneTakeX = 0;
  let oneTakeY = 0;
  if (props.oneTakeTransition?.enabled) {
    const otFrames = props.oneTakeTransition.durationFrames ?? 16;
    if (frame > totalFrames - otFrames) {
      const otProgress = interpolate(frame, [totalFrames - otFrames, totalFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const zoomTarget = props.oneTakeTransition.zoomLevel ?? 1.85;
      cameraScale = cameraScale * (1.0 + (zoomTarget - 1.0) * Math.pow(otProgress, 2));
      if (props.oneTakeTransition.target === "phone") {
        oneTakeX = -100 * otProgress;
        oneTakeY = -180 * otProgress;
      }
    }
  }

  // Shotcraft Camera Angles (Dutch Tilt & Dynamic Angles - kingselyjoe/video-shotcraft-dsh)
  let cameraRotation = 0;
  let cameraAngleOffsetY = 0;
  if (props.cameraAngle === "dutch_left") {
    cameraRotation = interpolate(frame, [0, 15], [0, -4.5], { extrapolateRight: "clamp" });
  } else if (props.cameraAngle === "dutch_right") {
    cameraRotation = interpolate(frame, [0, 15], [0, 4.5], { extrapolateRight: "clamp" });
  } else if (props.cameraAngle === "low_hero") {
    cameraAngleOffsetY = 24;
  } else if (props.cameraAngle === "high_tension") {
    cameraScale = cameraScale * 1.06;
    cameraRotation = Math.sin(frame * 0.25) * 0.8;
  }

  // 2.5D Multi-Plane Parallax Camera Drift (sanskarprajapati/parallax-doc)
  const isParallax = props.parallax ?? true;
  const parallaxDrift = isParallax
    ? interpolate(frame, [0, totalFrames], [-18, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  // Emotional screen shake (shock / impact) - STRICT 1.0 to 1.2 seconds maximum (30-36 frames)!
  // Never shake continuously across an entire 10-15s scene (causes extreme viewer fatigue).
  const hasShakeTrigger = Boolean(props.screenShake);

  // Decays smoothly from 1.0 down to 0.0 over at most 36 frames (~1.2s at 30fps)
  const maxShakeFrames = Math.min(Math.round(fps * 1.2), 36);
  const shakeIntensity =
    hasShakeTrigger && frame < maxShakeFrames
      ? Math.max(0, 1 - frame / maxShakeFrames)
      : 0;

  const shakeX = shakeIntensity > 0 ? Math.sin(frame * 3.0) * 5 * shakeIntensity : 0;
  const shakeY = shakeIntensity > 0 ? Math.cos(frame * 3.6) * 3 * shakeIntensity : 0;

  // Selective Caption Rule:
  // When a callout bubble, torn paper quote, or primary full-screen center card is active, do NOT show duplicate bottom captions.
  const isTornPaperDialogue = props.dialogueStyle === "torn_paper";
  const activeTornQuote =
    props.tornPaperQuote ||
    (isTornPaperDialogue && activeBubble
      ? {
          quote: activeBubble.text,
          speakerName: activeBubble.speakerName,
          speakerAvatar: activeBubble.speakerName,
          highlightWords: activeBubble.highlightText
            ? [activeBubble.highlightText]
            : props.highlightWords,
        }
      : null);

  const hasCallout = Boolean(
    (activeBubble && !isTornPaperDialogue) ||
      props.prop?.type === "dialogue" ||
      activeTornQuote
  );
  const hasActiveCard = Boolean(
    props.prop &&
      [
        "comparison_table",
        "tiered_benefit",
        "price_board",
        "book",
        "chart",
        "wisdom_takeaway",
      ].includes(props.prop.type)
  );
  const captionText = (props.narration || props.subtitle || "").trim();
  const showBottomCaption =
    !hasCallout && !hasActiveCard && captionText.length > 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0f172a" }}>
      <ShotcraftCamera config={props.shotcraftCamera}>
        {/* 1. Camera wrapper for environment & characters (Full Screen Edge-to-Edge) */}
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${cameraScale}) rotate(${cameraRotation}deg) translate(${shakeX + oneTakeX + parallaxDrift + cinematicPanX}px, ${shakeY + oneTakeY + cameraAngleOffsetY + shotOffsetY + cinematicPanY}px)`,
            transformOrigin: "center center",
            position: "relative",
          }}
        >
          {props.backgroundTheme
            ? renderDynamicScene(props, frame, fps, activeBubble, activePrimaryPose, activeSecondaryPose, activeTertiaryPose, isLandscape, walkXOffset)
            : renderPresetScene(props, frame, fps)}
        </div>
      </ShotcraftCamera>

      {/* 2. Floating Speech Callout Bubble or Cinematic Torn Paper Quote (Zero Duplicate Card Rule) */}
      {activeTornQuote ? (
        <TornPaperQuoteBanner config={activeTornQuote} frame={frame} />
      ) : (
        activeBubble && (
          <SpeechCalloutBubble
            text={activeBubble.text}
            speakerPosition={
              activeBubble.speakerPosition ||
              props.characterPosition ||
              (props.secondaryCharacter ? "left" : "center")
            }
            type={activeBubble.type}
            top={activeBubble.top}
            highlightText={activeBubble.highlightText}
            speakerName={activeBubble.speakerName}
            frame={bubbleLocalFrame}
          />
        )
      )}

      {/* 2.2 Universal Branding / Headquarters / Location Badge */}
      {props.brandingBadge && (() => {
        const startF = props.brandingBadge.start !== undefined ? Math.round(props.brandingBadge.start * 30) : 0;
        const durF = props.brandingBadge.duration !== undefined ? Math.round(props.brandingBadge.duration * 30) : (props.durationInFrames || 300);
        if (frame < startF || frame > startF + durF) return null;
        const badgeProgress = Math.min(1, Math.max(0, (frame - startF) / 12));
        const badgeScale = interpolate(badgeProgress, [0, 1], [0.85, 1]);
        const badgeOpacity = interpolate(badgeProgress, [0, 1], [0, 1]);

        return (
          <div
            style={{
              position: "absolute",
              top: isLandscape ? 20 : 38,
              left: "50%",
              transform: `translateX(-50%) scale(${badgeScale})`,
              opacity: badgeOpacity,
              zIndex: 45,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              gap: 16,
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: `3px solid ${props.brandingBadge.accentColor || "#f9a01b"}`,
              borderRadius: 24,
              padding: "10px 28px",
              boxShadow: `0 14px 40px rgba(0,0,0,0.85), 0 0 35px ${props.brandingBadge.accentColor || "rgba(249, 160, 27, 0.45)"}`,
            }}
          >
            {props.brandingBadge.logo && (
              <Img
                src={staticFile(props.brandingBadge.logo)}
                style={{
                  width: 52,
                  height: 48,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 10px rgba(249, 160, 27, 0.7))",
                }}
              />
            )}
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  color: "#ffffff",
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: "system-ui, sans-serif",
                  letterSpacing: "0.14em",
                }}
              >
                {props.brandingBadge.brandName}
              </div>
              {props.brandingBadge.subtext && (
                <div
                  style={{
                    color: props.brandingBadge.accentColor || "#f9a01b",
                    fontSize: 12,
                    fontWeight: 900,
                    fontFamily: "system-ui, sans-serif",
                    letterSpacing: "0.25em",
                  }}
                >
                  {props.brandingBadge.subtext}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* 2.3 Top-Left Contextual Pill Badge (ML Bhaiya Style: e.g. ⏱ ৩ মাস খেটে...) */}
      {props.topPillBadge && (() => {
        const startF = props.topPillBadge.start !== undefined ? Math.round(props.topPillBadge.start * 30) : 0;
        const durF = props.topPillBadge.duration !== undefined ? Math.round(props.topPillBadge.duration * 30) : (props.durationInFrames || 300);
        if (frame < startF || frame > startF + durF) return null;
        const p = Math.min(1, Math.max(0, (frame - startF) / 10));
        return (
          <div
            style={{
              position: "absolute",
              top: isLandscape ? 32 : 140,
              left: isLandscape ? 40 : 35,
              transform: `translateY(${(1 - p) * -16}px)`,
              opacity: p,
              backgroundColor: "rgba(15, 23, 42, 0.94)",
              border: `2px solid ${props.topPillBadge.color || "#f59e0b"}`,
              borderRadius: 20,
              padding: "8px 22px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              zIndex: 44,
              boxShadow: "0 8px 25px rgba(0, 0, 0, 0.8)",
              pointerEvents: "none",
            }}
          >
            {props.topPillBadge.icon && <span style={{ fontSize: 18 }}>{props.topPillBadge.icon}</span>}
            <span
              style={{
                color: props.topPillBadge.color || "#f59e0b",
                fontWeight: 900,
                fontSize: isLandscape ? 17 : 19,
                fontFamily: "'Hind Siliguri', sans-serif",
              }}
            >
              {props.topPillBadge.text}
            </span>
          </div>
        );
      })()}

      {/* 2.4 Corner Tech Mascot Robot */}
      {props.mascot !== false && (
        <div
          style={{
            position: "absolute",
            right: isLandscape ? 36 : 24,
            bottom: isLandscape ? 24 : 160,
            zIndex: 49,
            pointerEvents: "none",
          }}
        >
          <MascotRobot scale={isLandscape ? 0.95 : 0.85} />
        </div>
      )}

      {/* 2.5 Persistent Sticky Top Hook Strip (SobEUlto / YouTube Style) */}
      {props.stickyHook && (
        <StickyHookBanner config={props.stickyHook} frame={frame} />
      )}

      {/* 3. Contextual Animated Icons (Money, clock, food, bulb, alert etc.) */}
      {props.contextIcon && (
        <AnimatedIconOverlay
          icon={props.contextIcon.icon}
          position={props.contextIcon.position}
          size={props.contextIcon.size}
          animation={props.contextIcon.animation}
          label={props.contextIcon.label}
        />
      )}

      {/* 4. Screen-Space Motion Graphics (Only when no conflicting callout) */}
      {props.hookCard && !activeBubble && (
        <TopHookCard
          line1={props.hookCard.line1 || (props.hookCard as any).title}
          line2={props.hookCard.line2 || (props.hookCard as any).subtitle}
          text={props.hookCard.text || (props.hookCard as any).title}
          subtext={props.hookCard.subtext || (props.hookCard as any).subtitle}
          badge={props.hookCard.badge}
          top={props.hookCard.top ?? (props.stickyHook ? (isLandscape ? 115 : 205) : undefined)}
          delayFrames={props.hookCard.delayFrames ?? (props.hookCard.start !== undefined ? Math.round(props.hookCard.start * 30) : 0)}
          durationFrames={props.hookCard.durationFrames ?? (props.hookCard.duration ? Math.round(props.hookCard.duration * 30) : 135)}
        />
      )}

      {/* Avoid clutter: Never render PinNote if active speech bubble is open right now */}
      {props.pinNote &&
        !activeBubble &&
        props.prop?.type !== "comparison_table" &&
        props.prop?.type !== "tiered_benefit" &&
        props.prop?.type !== "price_board" &&
        props.prop?.type !== "smartphone" &&
        props.prop?.type !== "video_call" && (
          <PushpinNote
            category={props.pinNote.category ?? (props.pinNote as any).category}
            headline={props.pinNote.headline || (props.pinNote as any).title || ""}
            subtext={props.pinNote.subtext || (props.pinNote as any).text}
            top={props.pinNote.top ?? (props.stickyHook ? (isLandscape ? 110 : 205) : 140)}
            left={props.pinNote.position === "top-right" ? undefined : 60}
            right={props.pinNote.position === "top-right" ? 60 : undefined}
            delayFrames={props.pinNote.delayFrames ?? (props.pinNote.start !== undefined ? Math.round(props.pinNote.start * 30) : 0)}
            durationFrames={props.pinNote.durationFrames ?? (props.pinNote.duration ? Math.round(props.pinNote.duration * 30) : 135)}
          />
        )}

      {props.sticker && !activeBubble && (
        <AngledSticker
          text={props.sticker.text}
          bottom={props.sticker.bottom ?? 440}
          angle={props.sticker.angle ?? -3}
          delayFrames={props.sticker.delayFrames ?? (props.sticker.start !== undefined ? Math.round(props.sticker.start * 30) : 8)}
          durationFrames={props.sticker.durationFrames ?? (props.sticker.duration ? Math.round(props.sticker.duration * 30) : 120)}
        />
      )}

      {/* Vox-Style Torn Paper Card */}
      {props.tornPaperCard && !activeBubble && (
        <TornPaperCard config={props.tornPaperCard} />
      )}

      {/* Vox-Style Marker Highlight */}
      {props.markerHighlight && (
        <MarkerHighlight config={props.markerHighlight} />
      )}

      {/* UI Micro-Interactions: Live Number Ticker & Animated Mouse Cursor */}
      {props.countUp && (
        <CountUpNumber config={props.countUp} />
      )}

      {props.interactiveCursor && (
        <AnimatedCursor config={props.interactiveCursor} />
      )}

      {/* Dynamic Particle Burst (Confetti / Cash Rain / Sparkles) */}
      {props.particleBurst && (
        <ParticleBurst config={props.particleBurst} />
      )}

      {/* Pure CSS Device Mockup (iPhone, Browser, POS Terminal) */}
      {props.deviceMockup && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 14,
            pointerEvents: "none",
          }}
        >
          <DeviceMockup config={props.deviceMockup} />
        </div>
      )}

      {/* Continuous Morphing Container (Pill -> Card -> Panel) */}
      {props.continuousMorph && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 15,
            pointerEvents: "none",
          }}
        >
          <ContinuousMorphContainer config={props.continuousMorph} />
        </div>
      )}

      {/* Kinetic Typography (3D Flip, Stagger Wave, Blur Snap, Neon Pulse) */}
      {props.kineticText && (
        <div
          style={{
            position: "absolute",
            top: props.kineticText.position?.top ?? 220,
            left: props.kineticText.position?.left ?? 0,
            right: props.kineticText.position?.right ?? 0,
            bottom: props.kineticText.position?.bottom,
            display: "flex",
            justifyContent: "center",
            zIndex: 16,
            pointerEvents: "none",
          }}
        >
          <KineticText config={props.kineticText} />
        </div>
      )}

      {/* Single-Take Continuous Traveler Guide (Glowing Waypoint Orb) */}
      {props.traveler && (
        <TravelerGuide config={props.traveler} />
      )}

      {/* Extended Interactive Suite (Audio Visualizer, Lottie, Poll, Bento, Code, Map Pin, Whiteboard, Diagram, Audiogram) */}
      <InteractiveEffectsLayer
        audioVisualizer={props.audioVisualizer}
        lottie={props.lottie}
        pollCard={props.pollCard}
        bentoShowcase={props.bentoShowcase}
        codeShowcase={props.codeShowcase}
        mapPin={props.mapPin}
        whiteboard={props.whiteboard}
        diagram={props.diagram}
        audiogram={props.audiogram}
      />

      {/* Technical Cyberpunk HUD Overlay (Crosshairs, Frame Timecode, Audio Waveform) */}
      {props.cyberHud && (
        <CyberHudOverlay
          config={typeof props.cyberHud === "object" ? props.cyberHud : undefined}
        />
      )}

      {/* 5. Selective Bottom Subtitle: Only shown when no Callout Bubble or Center Card is active */}
      {showBottomCaption && (
        <SubtitlePill
          sceneIndex={props.sceneIndex}
          text={captionText}
          words={props.words}
          highlightWords={props.highlightWords ?? []}
          bottom={75}
          durationInFrames={props.durationInFrames ?? 240}
        />
      )}
    </AbsoluteFill>
  );
};

function renderCrowdLayer(crowd?: string) {
  if (!crowd || crowd === "none") return null;

  switch (crowd) {
    case "shoppers":
      return (
        <div
          style={{
            position: "absolute",
            bottom: 250,
            width: "100%",
            zIndex: 12,
            opacity: 0.85,
            filter: "blur(2px)",
            pointerEvents: "none",
          }}
        >
          {/* Background Shopper 1 (browsing left) */}
          <div style={{ position: "absolute", left: 100, bottom: 0 }}>
            <DynamicCharacter character="customer" pose="standing" scale={1.15} flip={false} isSpeaking={false} />
          </div>
          {/* Background Shopper 2 (browsing right) */}
          <div style={{ position: "absolute", right: 120, bottom: 0 }}>
            <DynamicCharacter character="employee" pose="standing" scale={1.15} flip={true} isSpeaking={false} />
          </div>
        </div>
      );

    case "office_team":
      return (
        <div
          style={{
            position: "absolute",
            bottom: 260,
            width: "100%",
            zIndex: 12,
            opacity: 0.82,
            filter: "blur(2px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ position: "absolute", left: 90, bottom: 0 }}>
            <DynamicCharacter character="sumon" pose="thinking" scale={1.12} flip={false} isSpeaking={false} />
          </div>
          <div style={{ position: "absolute", right: 100, bottom: 0 }}>
            <DynamicCharacter character="rafi" pose="standing" scale={1.12} flip={true} isSpeaking={false} />
          </div>
        </div>
      );

    case "village_crowd":
      return (
        <div
          style={{
            position: "absolute",
            bottom: 240,
            width: "100%",
            zIndex: 12,
            opacity: 0.85,
            filter: "blur(2px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ position: "absolute", left: 70, bottom: 0 }}>
            <DynamicCharacter character="father" pose="standing" scale={1.1} flip={false} isSpeaking={false} />
          </div>
          <div style={{ position: "absolute", left: "48%", transform: "translateX(-50%)", bottom: 0 }}>
            <DynamicCharacter character="villager" pose="standing" scale={1.08} flip={false} isSpeaking={false} />
          </div>
          <div style={{ position: "absolute", right: 80, bottom: 0 }}>
            <DynamicCharacter character="matobbor" pose="thinking" scale={1.1} flip={true} isSpeaking={false} />
          </div>
        </div>
      );

    case "classroom_students":
      return (
        <div
          style={{
            position: "absolute",
            bottom: 250,
            width: "100%",
            zIndex: 12,
            opacity: 0.85,
            filter: "blur(2px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ position: "absolute", left: 110, bottom: 0 }}>
            <DynamicCharacter character="student_boy" pose="standing" scale={1.1} flip={false} isSpeaking={false} />
          </div>
          <div style={{ position: "absolute", right: 110, bottom: 0 }}>
            <DynamicCharacter character="student_girl" pose="standing" scale={1.1} flip={true} isSpeaking={false} />
          </div>
        </div>
      );

    default:
      // Generic subtle crowd layer for any custom crowd name
      return (
        <div
          style={{
            position: "absolute",
            bottom: 250,
            width: "100%",
            zIndex: 12,
            opacity: 0.75,
            filter: "blur(2.5px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ position: "absolute", left: 90, bottom: 0 }}>
            <DynamicCharacter character="villager" pose="standing" scale={1.1} flip={false} isSpeaking={false} />
          </div>
          <div style={{ position: "absolute", right: 90, bottom: 0 }}>
            <DynamicCharacter character="friend" pose="standing" scale={1.1} flip={true} isSpeaking={false} />
          </div>
        </div>
      );
  }
}

/**
 * Fully Dynamic & Data-Driven Scene Renderer:
 * Changes backgrounds, props, character positions, and stickers dynamically
 * based on whatever story/script is passed!
 */
function renderDynamicScene(
  props: AnimatedStorySceneProps,
  frame: number,
  fps: number,
  activeBubble?: any,
  activePrimaryPose: CharacterPose = "standing",
  activeSecondaryPose: CharacterPose = "standing",
  activeTertiaryPose: CharacterPose = "standing",
  isLandscape: boolean = false,
  walkXOffset: number = 0
) {
  const {
    character = "nabil",
    characterPosition = props.secondaryCharacter
      ? props.tertiaryCharacter
        ? "right"
        : "right"
      : "center",
    secondaryCharacter,
    secondaryPosition = "left",
    tertiaryCharacter,
    tertiaryPosition = "center",
    crowd,
    backgroundTheme = "corporate_office",
    pinNote,
    sticker,
    prop,
  } = props;

  // Speaker Resolution:
  // ONLY when a dialogue bubble is actively playing at this frame does someone speak!
  // When Narrator is speaking (activeBubble is null), ALL characters' mouths stay closed in a clean resting line!
  let isPrimarySpeaking = false;
  let isSecondarySpeaking = false;
  let isTertiarySpeaking = false;

  if (activeBubble) {
    const bubblePos = activeBubble.speakerPosition || "left";
    const charName = String(character).toLowerCase();
    const secName = String(secondaryCharacter || "").toLowerCase();
    const tertName = String(tertiaryCharacter || "").toLowerCase();
    const spkName = (activeBubble.speakerName || "").toLowerCase();

    // Priority 1: Semantic Speaker Name Matching
    if (spkName) {
      if (
        spkName.includes(charName) ||
        (charName.includes("rashed") && spkName.includes("রাশেদ")) ||
        (charName.includes("jamal") && spkName.includes("জামাল")) ||
        (charName.includes("rafi") && spkName.includes("রাফি")) ||
        (charName.includes("nabil") && spkName.includes("নাবিল")) ||
        (charName.includes("hasan") && spkName.includes("হাসান"))
      ) {
        isPrimarySpeaking = true;
      } else if (
        secName &&
        (spkName.includes(secName) ||
          (secName.includes("employee") && (spkName.includes("কর্মচারী") || spkName.includes("সেলসম্যান"))) ||
          (secName.includes("customer") && spkName.includes("কাস্টমার")) ||
          (secName.includes("father") && spkName.includes("বাবা")) ||
          (secName.includes("friend") && spkName.includes("বন্ধু")) ||
          (secName.includes("boss") && spkName.includes("বস")))
      ) {
        isSecondarySpeaking = true;
      } else if (
        tertName &&
        (spkName.includes(tertName) ||
          (tertName.includes("customer") && spkName.includes("কাস্টমার")) ||
          (tertName.includes("employee") && (spkName.includes("কর্মচারী") || spkName.includes("সেলসম্যান"))) ||
          (tertName.includes("friend") && spkName.includes("বন্ধু")))
      ) {
        isTertiarySpeaking = true;
      }
    }

    // Priority 2: Fallback to speakerPosition matching
    if (!isPrimarySpeaking && !isSecondarySpeaking && !isTertiarySpeaking) {
      if (bubblePos === characterPosition) {
        isPrimarySpeaking = true;
      } else if (bubblePos === secondaryPosition) {
        isSecondarySpeaking = true;
      } else if (bubblePos === tertiaryPosition) {
        isTertiarySpeaking = true;
      } else if (bubblePos === "right") {
        isPrimarySpeaking = true;
      } else if (bubblePos === "center" && tertiaryCharacter) {
        isTertiarySpeaking = true;
      } else {
        isSecondarySpeaking = true;
      }
    }
  } else {
    // Narrator is speaking or quiet scene: all characters' mouths remain closed!
    isPrimarySpeaking = false;
    isSecondarySpeaking = false;
    isTertiarySpeaking = false;
  }

  return (
    <>
      {/* 1. Dynamic Background Theme */}
      <SceneBackground theme={backgroundTheme} />

      {/* 1.5 Atmospheric Lighting Mood (50°C sun, night melancholy, golden hope, tense red) */}
      {renderLightingMood(props.lightingMood)}

      {/* 2. Crowd Background Depth Layer (Depth of field behind characters) */}
      {renderCrowdLayer(crowd)}

      {/* 3. Dynamic Scene Props (Books, Charts, Scales, Shields, Dialogue Bubbles, Questions) */}
      <ScenePropRenderer prop={prop} frame={frame} isLandscape={isLandscape} />

      {/* 4. Characters Staging: 3 Characters, 2 Characters, or 1 Character */}
      {secondaryCharacter && tertiaryCharacter ? (
        /* 3-Character Staging */
        <>
          {/* Secondary Character (Left) */}
          <div
            style={{
              position: "absolute",
              bottom: isLandscape
                ? 50
                : (prop?.type === "dining_table" ||
                   prop?.type === "courtroom_desk" ||
                   prop?.type === "tea_stall_bench"
                     ? 195
                     : 160),
              left: secondaryPosition === "left" ? 20 : undefined,
              right: secondaryPosition === "right" ? 20 : undefined,
              zIndex: 18,
            }}
          >
            <DynamicCharacter
              character={secondaryCharacter}
              overrides={props.secondaryOverrides}
              pose={activeSecondaryPose}
              scale={isLandscape ? 1.05 : 1.55}
              flip={secondaryPosition === "right"}
              isSpeaking={isSecondarySpeaking}
              isSeated={
                prop?.type === "dining_table" ||
                prop?.type === "courtroom_desk" ||
                prop?.type === "tea_stall_bench"
              }
              emotionEffect={props.secondaryEmotionEffect}
            />
          </div>

          {/* Tertiary Character (Center) */}
          <div
            style={{
              position: "absolute",
              bottom: isLandscape
                ? 50
                : (prop?.type === "dining_table" ||
                   prop?.type === "courtroom_desk" ||
                   prop?.type === "tea_stall_bench"
                     ? 195
                     : 160),
              left: tertiaryPosition === "left" ? 20 : tertiaryPosition === "right" ? undefined : "50%",
              right: tertiaryPosition === "right" ? 20 : undefined,
              transform: tertiaryPosition === "center" ? "translateX(-50%)" : undefined,
              zIndex: 17,
            }}
          >
            <DynamicCharacter
              character={tertiaryCharacter}
              overrides={props.tertiaryOverrides}
              pose={activeTertiaryPose}
              scale={isLandscape ? 1.05 : 1.55}
              flip={tertiaryPosition === "right"}
              isSpeaking={isTertiarySpeaking}
              isSeated={
                prop?.type === "dining_table" ||
                prop?.type === "courtroom_desk" ||
                prop?.type === "tea_stall_bench"
              }
            />
          </div>

          {/* Main Protagonist Character (Right) */}
          <div
            style={{
              position: "absolute",
              bottom: isLandscape
                ? 50
                : (prop?.type === "dining_table" ||
                   prop?.type === "courtroom_desk" ||
                   prop?.type === "tea_stall_bench"
                     ? 195
                     : 160),
              left: characterPosition === "left" ? 20 : undefined,
              right: characterPosition === "right" ? 20 : undefined,
              zIndex: 18,
            }}
          >
            <DynamicCharacter
              character={character}
              overrides={props.characterOverrides}
              pose={activePrimaryPose}
              scale={isLandscape ? 1.05 : 1.55}
              flip={characterPosition === "right"}
              metaphor={props.metaphor?.type}
              rackFocus={props.rackFocus}
              isSpeaking={isPrimarySpeaking}
              isSeated={
                prop?.type === "dining_table" ||
                prop?.type === "courtroom_desk" ||
                prop?.type === "tea_stall_bench"
              }
              emotionEffect={props.emotionEffect}
            />
          </div>
        </>
      ) : secondaryCharacter ? (
        /* 2-Character Staging */
        (() => {
          const isSecSeated =
            activeSecondaryPose === "sitting_desk" ||
            activeSecondaryPose === "using_computer" ||
            prop?.type === "dining_table" ||
            prop?.type === "courtroom_desk" ||
            prop?.type === "tea_stall_bench";

          const isPrimSeated =
            activePrimaryPose === "sitting_desk" ||
            activePrimaryPose === "using_computer" ||
            prop?.type === "dining_table" ||
            prop?.type === "courtroom_desk" ||
            prop?.type === "tea_stall_bench";

          const isWalking =
            activePrimaryPose === "walking" ||
            activePrimaryPose === "walking_phone";
          const walkEntranceX = isWalking
            ? interpolate(
                frame,
                [0, 90],
                [characterPosition === "right" ? 220 : -220, 0],
                { extrapolateRight: "clamp" }
              )
            : 0;

          const charScale = isLandscape ? 1.15 : 1.75;
          const charBottom = isLandscape ? 50 : (isSecSeated ? 195 : 160);
          const charBottomPrim = isLandscape ? 50 : (isPrimSeated ? 195 : 160);

          return (
            <>
              {/* Secondary Character (e.g. Rafiq Saheb / Senior Mentor) */}
              <div
                style={{
                  position: "absolute",
                  bottom: charBottom,
                  left: secondaryPosition === "left" ? (isLandscape ? 60 : 80) : undefined,
                  right: secondaryPosition === "right" ? (isLandscape ? 60 : 80) : undefined,
                  zIndex: 18,
                }}
              >
                <DynamicCharacter
                  character={secondaryCharacter}
                  overrides={props.secondaryOverrides}
                  pose={activeSecondaryPose}
                  scale={charScale}
                  flip={secondaryPosition === "right"}
                  isSpeaking={isSecondarySpeaking}
                  isSeated={isSecSeated}
                  emotionEffect={props.secondaryEmotionEffect}
                />
                {props.secondaryBadge && (
                  <div
                    style={{
                      backgroundColor: "rgba(15, 23, 42, 0.92)",
                      border: "1.5px solid #475569",
                      borderRadius: 16,
                      padding: "4px 18px",
                      color: "#f8fafc",
                      fontSize: isLandscape ? 15 : 17,
                      fontWeight: 800,
                      textAlign: "center",
                      marginTop: 8,
                      boxShadow: "0 6px 15px rgba(0,0,0,0.6)",
                      fontFamily: "'Hind Siliguri', sans-serif",
                    }}
                  >
                    {props.secondaryBadge}
                  </div>
                )}
              </div>

              {/* Main Protagonist Character (e.g. Asif) */}
              <div
                style={{
                  position: "absolute",
                  bottom: charBottomPrim,
                  left: characterPosition === "left" ? (isLandscape ? 60 : 80) : undefined,
                  right: characterPosition === "right" ? (isLandscape ? 60 : 80) : undefined,
                  transform:
                    walkXOffset !== 0
                      ? `translateX(${walkXOffset}px)`
                      : walkEntranceX !== 0
                      ? `translateX(${walkEntranceX}px)`
                      : undefined,
                  zIndex: isPrimSeated ? 18 : 25,
                }}
              >
                <DynamicCharacter
                  character={character}
                  overrides={props.characterOverrides}
                  pose={activePrimaryPose}
                  scale={charScale}
                  flip={characterPosition === "right"}
                  metaphor={props.metaphor?.type}
                  rackFocus={props.rackFocus}
                  isSpeaking={isPrimarySpeaking}
                  isSeated={isPrimSeated}
                  emotionEffect={props.emotionEffect}
                />
                {props.characterBadge && (
                  <div
                    style={{
                      backgroundColor: "rgba(15, 23, 42, 0.92)",
                      border: "1.5px solid #475569",
                      borderRadius: 16,
                      padding: "4px 18px",
                      color: "#f8fafc",
                      fontSize: isLandscape ? 15 : 17,
                      fontWeight: 800,
                      textAlign: "center",
                      marginTop: 8,
                      boxShadow: "0 6px 15px rgba(0,0,0,0.6)",
                      fontFamily: "'Hind Siliguri', sans-serif",
                    }}
                  >
                    {props.characterBadge}
                  </div>
                )}
              </div>
            </>
          );
        })()
      ) : character && character !== "none" ? (
        /* Single Main Character */
        (() => {
          const isSeated =
            activePrimaryPose === "sitting_desk" ||
            activePrimaryPose === "using_computer" ||
            prop?.type === "office_desk_computer" ||
            prop?.type === "executive_desk" ||
            prop?.type === "ceo_office_desk" ||
            prop?.type === "courtroom_desk" ||
            prop?.type === "cash_counter" ||
            prop?.type === "dining_table";

          // In landscape (16:9), if a prop is on the left, stage character on the right side
          const hasLeftProp =
            isLandscape &&
            Boolean(
              prop &&
              prop.type !== "none" &&
              prop.type !== "office_desk_computer" &&
              prop.type !== "executive_desk" &&
              prop.type !== "ceo_office_desk"
            );

          const effectivePos = hasLeftProp ? "right" : characterPosition;

          const defaultScale = isLandscape ? 1.25 : 1.85;
          const deskScale = isLandscape ? 1.22 : 1.75;
          const propScale = isLandscape ? 1.25 : 1.45;

          const scale =
            prop?.type === "software_mockup"
              ? (isLandscape ? 1.05 : 1.12)
              : isSeated
              ? deskScale
              : hasLeftProp
              ? propScale
              : defaultScale;

          const bottomPos = isLandscape
            ? (isSeated ? 70 : 55)
            : (isSeated ? 195 : (hasLeftProp ? 120 : 160));

          const sideOffset = isLandscape ? 280 : 80;

          return (
            <div
              style={{
                position: "absolute",
                bottom: bottomPos,
                left:
                  effectivePos === "left"
                    ? sideOffset
                    : effectivePos === "right"
                    ? undefined
                    : "50%",
                right: effectivePos === "right" ? sideOffset : undefined,
                transform:
                  walkXOffset !== 0
                    ? `${effectivePos === "center" ? "translateX(-50%) " : ""}translateX(${walkXOffset}px)`
                    : effectivePos === "center"
                    ? "translateX(-50%)"
                    : undefined,
                zIndex: isSeated ? 18 : 25,
              }}
            >
              <DynamicCharacter
                character={character}
                overrides={props.characterOverrides}
                pose={activePrimaryPose}
                scale={scale}
                flip={effectivePos === "right" && hasLeftProp ? true : effectivePos === "right"}
                metaphor={props.metaphor?.type}
                rackFocus={props.rackFocus}
                isSpeaking={isPrimarySpeaking}
                isSeated={isSeated}
                emotionEffect={props.emotionEffect}
              />
              {props.characterBadge && (
                <div
                  style={{
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    border: "1.5px solid #475569",
                    borderRadius: 16,
                    padding: "4px 18px",
                    color: "#f8fafc",
                    fontSize: isLandscape ? 15 : 17,
                    fontWeight: 800,
                    textAlign: "center",
                    marginTop: 8,
                    boxShadow: "0 6px 15px rgba(0,0,0,0.6)",
                    fontFamily: "'Hind Siliguri', sans-serif",
                  }}
                >
                  {props.characterBadge}
                </div>
              )}
            </div>
          );
        })()
      ) : null}
    </>
  );
}

/**
 * Fallback preset renderer for backward compatibility (Nabil Law 46 / Rafi Law 1)
 */
function renderPresetScene(
  props: AnimatedStorySceneProps,
  frame: number,
  fps: number
) {
  const { sceneIndex, character = "nabil", secondaryCharacter = "father" } = props;

  switch (sceneIndex) {
    case 1:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "village_sunset",
          character,
          characterPose: "sad",
          characterPosition: "center",
          pinNote: {
            category: "সামাজিক মনস্তত্ত্ব",
            headline: "হিংসার শুরু!",
            subtext: "অর্জনের চেয়ে ভুলের খোঁজে",
            position: "top-left",
          },
          sticker: { text: "ভুল খোঁজার রাজনীতি!", angle: -5 },
        },
        frame,
        fps
      );

    case 2:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "home_study",
          character,
          characterPose: "thinking",
          characterPosition: "center",
          pinNote: {
            category: "জীবনের গল্প",
            headline: "বড় স্বপ্ন",
            subtext: "সাধারণ থেকে অসাধারণ যাত্রা",
            position: "top-right",
          },
          sticker: { text: "কঠিন পরিশ্রম!", angle: 4 },
        },
        frame,
        fps
      );

    case 3:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "corporate_office",
          character,
          characterPose: "presenting",
          characterPosition: "center",
          prop: {
            type: "chart",
            chartTitle: "BUSINESS GROWTH ★★★",
            chartDirection: "up",
            chartMetric: "REVENUE 10X 🚀",
          },
          pinNote: {
            category: "ব্যবসায় সাফল্য",
            headline: "বিশাল ব্যবসা",
            subtext: "কয়েক বছরের কঠিন সাধনা",
            position: "top-left",
          },
          sticker: { text: "বিরাট সফলতা!", angle: -5 },
        },
        frame,
        fps
      );

    case 4:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "dark_conflict",
          character,
          characterPose: "sad",
          characterPosition: "center",
          prop: {
            type: "dialogue",
            dialogueLeft: "ওর তো অনেক টাকা!",
            dialogueRight: "নিজেকে বড় ভাবে!",
          },
          pinNote: {
            category: "মানুষের আচরণ",
            headline: "কানাঘুষা শুরু",
            subtext: "ওর তো এখন অহংকার!",
            position: "top-right",
          },
          sticker: { text: "পেছনে সমালোচনা!", angle: 5 },
        },
        frame,
        fps
      );

    case 5:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "blue_melancholy",
          character,
          characterPose: "thinking",
          characterPosition: "center",
          prop: { type: "question_marks" },
          pinNote: {
            category: "বিস্ময় ও বেদনা",
            headline: "হতাশ মন",
            subtext: "দোয়া করা মানুষগুলোই সমালোচক",
            position: "top-left",
          },
          sticker: { text: "আচমকা পরিবর্তন!", angle: -5 },
        },
        frame,
        fps
      );

    case 6:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "warm_study",
          character,
          characterPose: "standing",
          characterPosition: "right",
          secondaryCharacter,
          secondaryPose: "explaining",
          secondaryPosition: "left",
          pinNote: {
            category: "উপদেশ",
            headline: "বিনীত হওয়ার শিক্ষা",
            subtext: "সবার চেয়ে বড় ভেবো না",
            position: "top-right",
          },
          sticker: { text: "অমূল্য উপদেশ!", angle: 4 },
        },
        frame,
        fps
      );

    case 7:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "corporate_office",
          character,
          characterPose: "standing",
          characterPosition: "center",
          prop: {
            type: "scale",
            scaleLeftLabel: "সাফল্য",
            scaleRightLabel: "বিনয়",
          },
          pinNote: {
            category: "আসল শিক্ষা",
            headline: "উপলব্ধি",
            subtext: "অন্যকে ছোট নয়, বড় করো",
            position: "top-left",
          },
          sticker: { text: "আসল সত্য!", angle: -5 },
        },
        frame,
        fps
      );

    case 8:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "deep_library",
          character: undefined, // Pure book spotlight
          prop: {
            type: "book",
            bookAuthor: "ROBERT GREENE",
            bookTitle: "THE 48 LAWS OF POWER",
            lawNumber: "LAW 46",
            lawTitle: "NEVER APPEAR TOO PERFECT",
            lawTakeaway: "নিজেকে কখনো অতি-নিখুঁত হিসেবে তুলে ধরবেন না!",
          },
          pinNote: {
            category: "রবার্ট গ্রিন",
            headline: "Law 46",
            subtext: "অহংকারের বিরুদ্ধে ঢাল",
            position: "top-left",
          },
          sticker: { text: "Law 46!", angle: 6 },
        },
        frame,
        fps
      );

    case 9:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "dramatic_red",
          character,
          characterPose: "standing",
          characterPosition: "center",
          prop: {
            type: "shield",
            shieldLabel: "ঈর্ষার হাত থেকে বাঁচতে বিনয়ী হোন",
          },
          pinNote: {
            category: "মনস্তাত্ত্বিক সত্য",
            headline: "ঈর্ষার ফাঁদ",
            subtext: "ভুলগুলোই তাদের কাছে বড়",
            position: "top-right",
          },
          sticker: { text: "বিনয় হারাবেন না!", angle: -5 },
        },
        frame,
        fps
      );

    case 10:
    default:
      return renderDynamicScene(
        {
          ...props,
          backgroundTheme: "golden_sunrise",
          character,
          characterPose: "standing",
          characterPosition: "right",
          secondaryCharacter,
          secondaryPose: "standing",
          secondaryPosition: "left",
          pinNote: {
            category: "জীবনবোধ",
            headline: "আচরণই পরিচয়",
            subtext: "সাফল্যের আসল রহস্য",
            position: "top-right",
          },
          sticker: { text: "আপনার মতামত জানান!", angle: -5 },
        },
        frame,
        fps
      );
  }
}

function renderLightingMood(mood?: LightingMood) {
  if (!mood || mood === "normal") return null;

  let background = "";
  switch (mood) {
    case "harsh_sun":
      // 50°C Saudi Arabia / Desert heat shimmer
      background =
        "radial-gradient(circle at 80% 15%, rgba(251, 191, 36, 0.32) 0%, rgba(245, 158, 11, 0.16) 45%, rgba(217, 119, 6, 0.08) 75%, transparent 100%)";
      break;
    case "melancholy_night":
      // Lonely bedroom in Saudi / Desolation
      background =
        "linear-gradient(180deg, rgba(15, 23, 42, 0.45) 0%, rgba(30, 27, 75, 0.35) 60%, rgba(15, 23, 42, 0.5) 100%)";
      break;
    case "warm_golden":
      // Hope, redemption, family reunion
      background =
        "radial-gradient(circle at 50% 90%, rgba(245, 158, 11, 0.28) 0%, rgba(251, 191, 36, 0.12) 50%, transparent 80%)";
      break;
    case "tense_red":
      // Conflict, betrayal, hospital emergency
      background =
        "radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.22) 0%, rgba(185, 28, 28, 0.1) 60%, transparent 100%)";
      break;
    default:
      return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background,
        pointerEvents: "none",
        zIndex: 14,
        mixBlendMode: "screen",
      }}
    />
  );
}
