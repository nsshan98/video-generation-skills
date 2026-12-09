import React from "react";
import { AppScreenMock } from "./components/interactive/AppScreenMock";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timelineData from "./timeline.json";
import { AnimatedStoryScene } from "./components/scenes/AnimatedStoryScene";
import { MotionGraphicsScene } from "./components/scenes/MotionGraphicsScene";
import {
  CinematicVideoScene,
  computeCameraMotionTransform,
} from "./components/scenes/CinematicVideoScene";
import { ThreeDStoryScene } from "./components/scenes/ThreeDStoryScene";
import { TopProgressBar } from "./components/interactive/TopProgressBar";
import { AudioVisualizer } from "./components/interactive/AudioVisualizer";
import { CinematicOverlay } from "./components/overlays/CinematicOverlay";
import { CyberHudOverlay } from "./components/overlays/CyberHudOverlay";
import {
  TransitionSeries,
  TransitionPresentation,
  linearTiming,
  springTiming,
  crossZoom,
  dreamyZoom,
  filmBurn,
  pushCut,
  blurSlide,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import {
  TimelineItem,
  ImageClipItem,
  CaptionItem,
  SceneTransitionConfig,
  UniversalTimeline,
} from "./timelineTypes";

// Motion-animated Image Component
const AnimatedImage: React.FC<{
  item: ImageClipItem;
  durationInFrames: number;
  fps: number;
}> = ({ item, durationInFrames, fps }) => {
  const frame = useCurrentFrame();
  const transform = computeCameraMotionTransform(
    item.motion,
    frame,
    durationInFrames,
    {
      zoomFrom: item.zoomFrom,
      zoomTo: item.zoomTo ?? 1.15,
      panXFrom: item.panXFrom,
      panXTo: item.panXTo,
      panYFrom: item.panYFrom,
      panYTo: item.panYTo,
    }
  );

  const fadeInFrames = item.fadeIn ? Math.round(item.fadeIn * fps) : 8;
  const fadeOutFrames = item.fadeOut ? Math.round(item.fadeOut * fps) : 8;
  const opacity = interpolate(
    frame,
    [0, fadeInFrames, Math.max(fadeInFrames, durationInFrames - fadeOutFrames), durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        <Img
          src={staticFile(item.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: item.fit ?? "cover",
          }}
        />
      </div>

      {item.vignette !== false && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.85) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// Kinetic Caption / Subtitle Component
const CaptionOverlay: React.FC<{
  item: CaptionItem;
  durationInFrames: number;
}> = ({ item, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scalePop = spring({
    fps,
    frame,
    config: { damping: 14, mass: 0.6, stiffness: 180 },
  });

  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 6), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const preset = item.preset ?? "tiktok";
  const defaultY = preset === "cinema" ? 1500 : 1420;
  const topPos = item.y ?? defaultY;

  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: topPos,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity: fadeOut,
        transform: `scale(${scalePop})`,
      }}
    >
      <div
        style={{
          backgroundColor: item.backgroundColor ?? "rgba(0, 0, 0, 0.78)",
          backdropFilter: "blur(8px)",
          border: "2px solid rgba(255, 255, 255, 0.15)",
          borderRadius: 24,
          padding: "16px 32px",
          maxWidth: "90%",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.6)",
        }}
      >
        <span
          style={{
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: item.fontSize ?? 54,
            fontWeight: 800,
            lineHeight: 1.25,
            color: item.color ?? "#ffffff",
            textAlign: "center",
            display: "inline-block",
            letterSpacing: "-0.01em",
          }}
        >
          {item.text}
        </span>
      </div>
    </div>
  );
};

// Smart BGM Auto-Ducking Component (video-editor-skills music-and-sound standard)
const DuckedBgmTrack: React.FC<{
  src: string;
  baseVolume?: number;
  duckedVolume?: number;
  autoDucking?: boolean;
  voiceIntervals?: Array<{ startFrame: number; endFrame: number }>;
}> = ({
  src,
  baseVolume = 0.32,
  duckedVolume = 0.08,
  autoDucking = true,
  voiceIntervals = [],
}) => {
    const frame = useCurrentFrame();

    if (!autoDucking || voiceIntervals.length === 0) {
      return <Audio src={staticFile(src)} volume={baseVolume} loop />;
    }

    // Smooth BGM Ducking Envelope (music-and-sound: -14 dB under speech, 1.2s rise starting 0.9s before cut)
    let duckRatio = 1.0; // 0 = fully ducked, 1 = full ambient volume

    for (const interval of voiceIntervals) {
      const riseStart = interval.endFrame - 27; // ~0.9s before speech ends
      const riseEnd = riseStart + 36;           // ~1.2s rise duration
      const fallStart = interval.startFrame - 30; // ~1.0s fall before speech begins

      if (frame >= fallStart && frame <= interval.startFrame) {
        // Smooth fall into speech
        const progress = (frame - fallStart) / 30;
        duckRatio = Math.min(duckRatio, 1 - progress);
      } else if (frame > interval.startFrame && frame < riseStart) {
        // Core active speech (-14 dB attenuation)
        duckRatio = 0.0;
      } else if (frame >= riseStart && frame <= riseEnd) {
        // Smooth swell/rise into B-roll or pause
        const progress = (frame - riseStart) / 36;
        duckRatio = Math.min(duckRatio, progress);
      }
    }

    const currentVol = duckedVolume + (baseVolume - duckedVolume) * Math.max(0, Math.min(1, duckRatio));
    return <Audio src={staticFile(src)} volume={currentVol} loop />;
  };

function resolveTransitionPresentation(
  transition: SceneTransitionConfig,
  width: number,
  height: number
): TransitionPresentation<any> {
  const dir = transition.direction || "from-right";
  switch (transition.type) {
    case "slide":
      return slide({ direction: dir });
    case "wipe":
      return wipe({ direction: dir });
    case "flip":
      return flip({ direction: dir });
    case "clockWipe":
      return clockWipe({ width, height });
    case "crossZoom":
      return crossZoom({});
    case "dreamyZoom":
      return dreamyZoom({});
    case "filmBurn":
      return filmBurn({});
    case "pushCut":
      return pushCut({ incomingEndScale: 1.0 });
    case "blurSlide":
      return blurSlide({ direction: dir });
    case "fade":
    default:
      return fade();
  }
}

export interface VideoProps {
  timeline?: UniversalTimeline;
  isTransparent?: boolean;
}

export const Video: React.FC<VideoProps> = ({ timeline: propTimeline, isTransparent: propTransparent }) => {
  const activeTimeline = (propTimeline || timelineData) as any;
  const isTransparent = propTransparent ?? activeTimeline.isTransparent ?? false;
  const { width: compWidth, height: compHeight } = useVideoConfig();

  // =========================================================================
  // 2D CARTOON CHARACTER STORYTELLING & MULTITRACK ENGINE
  // =========================================================================
  const fps = activeTimeline.fps || 30;
  const toFrames = (seconds: number) => Math.round(seconds * fps);
  const items: TimelineItem[] = (activeTimeline.items as TimelineItem[]) || [];

  const isVisualItem = (item: TimelineItem) =>
    item.type === "animated-scene" ||
    item.type === "motion-graphics-scene" ||
    item.type === "three-d-scene" ||
    item.type === "image" ||
    item.type === "video";

  const renderVisualContent = (item: TimelineItem, duration: number) => {
    if (item.type === "animated-scene") {
      return (
        <AnimatedStoryScene
          sceneIndex={item.sceneIndex}
          subtitle={item.subtitle}
          narration={(item as any).narration}
          words={(item as any).words}
          durationInFrames={duration}
          highlightWords={item.highlightWords}
          character={item.character}
          characterOverrides={item.characterOverrides}
          characterPose={item.characterPose}
          characterPosition={item.characterPosition}
          secondaryCharacter={item.secondaryCharacter}
          secondaryOverrides={item.secondaryOverrides}
          secondaryPose={item.secondaryPose}
          secondaryPosition={item.secondaryPosition}
          backgroundTheme={item.backgroundTheme as any}
          pinNote={item.pinNote}
          sticker={item.sticker}
          prop={item.prop}
          hookCard={item.hookCard}
          metaphor={item.metaphor}
          rackFocus={item.rackFocus}
          speechBubble={item.speechBubble}
          speechBubbles={(item as any).speechBubbles}
          characterPoses={(item as any).characterPoses}
          secondaryPoses={(item as any).secondaryPoses}
          tertiaryCharacter={item.tertiaryCharacter}
          tertiaryOverrides={item.tertiaryOverrides}
          tertiaryPose={item.tertiaryPose}
          tertiaryPosition={item.tertiaryPosition}
          tertiaryPoses={(item as any).tertiaryPoses}
          crowd={item.crowd}
          contextIcon={item.contextIcon}
          screenShake={item.screenShake}
          interactiveCursor={(item as any).interactiveCursor}
          countUp={(item as any).countUp}
          particleBurst={(item as any).particleBurst}
          markerHighlight={(item as any).markerHighlight}
          tornPaperCard={(item as any).tornPaperCard}
          oneTakeTransition={(item as any).oneTakeTransition}
          cameraAngle={(item as any).cameraAngle}
          parallax={(item as any).parallax}
          cameraMotion={(item as any).cameraMotion}
          cameraShot={(item as any).cameraShot}
          poseSequence={(item as any).poseSequence}
          secondaryPoseSequence={(item as any).secondaryPoseSequence}
          emotionEffect={(item as any).emotionEffect}
          secondaryEmotionEffect={(item as any).secondaryEmotionEffect}
          walkIn={(item as any).walkIn}
          lightingMood={(item as any).lightingMood}
          stickyHook={(item as any).stickyHook}
          tornPaperQuote={(item as any).tornPaperQuote}
          dialogueStyle={(item as any).dialogueStyle}
          brandingBadge={(item as any).brandingBadge}
          mascot={(item as any).mascot}
          characterBadge={(item as any).characterBadge}
          secondaryBadge={(item as any).secondaryBadge}
          topPillBadge={(item as any).topPillBadge}
          jumpCutZoom={(item as any).jumpCutZoom}
          cyberHud={(item as any).cyberHud}
          kineticText={(item as any).kineticText}
          traveler={(item as any).traveler}
          continuousMorph={(item as any).continuousMorph}
          deviceMockup={(item as any).deviceMockup}
          bpm={(item as any).bpm || activeTimeline.bpm}
          shotcraftCamera={(item as any).shotcraftCamera}
          audioVisualizer={(item as any).audioVisualizer}
          lottie={(item as any).lottie}
          pollCard={(item as any).pollCard}
          bentoShowcase={(item as any).bentoShowcase}
          codeShowcase={(item as any).codeShowcase}
          mapPin={(item as any).mapPin}
          whiteboard={(item as any).whiteboard}
          diagram={(item as any).diagram}
          audiogram={(item as any).audiogram}
        />
      );
    }

    if (item.type === "motion-graphics-scene") {
      return (
        <>
          <MotionGraphicsScene
          type={item.mgType}
          title={item.title}
          subtitle={item.subtitle}
          badge={item.badge}
          imageSrc={(item as any).imageSrc}
          logoSrc={(item as any).logoSrc}
          ctaLabel={(item as any).ctaLabel}
          accentColor={(item as any).accentColor}
          narration={(item as any).narration}
          words={(item as any).words}
          highlightWords={(item as any).highlightWords}
          comparisonLeft={item.comparisonLeft}
          comparisonRight={item.comparisonRight}
          checklistItems={item.checklistItems}
          flowSteps={item.flowSteps}
          timeLabel={item.timeLabel}
          timeDetail={item.timeDetail}
          timeIcon={item.timeIcon}
          quoteText={item.quoteText}
          quoteAuthor={item.quoteAuthor}
          optionsCTA={item.optionsCTA}
          backgroundGradient={item.backgroundGradient}
          browserUrl={(item as any).browserUrl}
          interactiveCursor={(item as any).interactiveCursor}
          countUp={(item as any).countUp}
          particleBurst={(item as any).particleBurst}
          markerHighlight={(item as any).markerHighlight}
          tornPaperCard={(item as any).tornPaperCard}
          cyberHud={(item as any).cyberHud}
          kineticText={(item as any).kineticText}
          traveler={(item as any).traveler}
          continuousMorph={(item as any).continuousMorph}
          deviceMockup={(item as any).deviceMockup}
          shotcraftCamera={(item as any).shotcraftCamera}
          audioVisualizer={(item as any).audioVisualizer}
          lottie={(item as any).lottie}
          pollCard={(item as any).pollCard}
          bentoShowcase={(item as any).bentoShowcase}
          codeShowcase={(item as any).codeShowcase}
          mapPin={(item as any).mapPin}
          whiteboard={(item as any).whiteboard}
          diagram={(item as any).diagram}
          audiogram={(item as any).audiogram}
          interactivePhone={(item as any).interactivePhone}
          playStoreMorph={(item as any).playStoreMorph}
          interactiveBento={(item as any).interactiveBento}
          webBrowserDemo={(item as any).webBrowserDemo}
        />
        {(item as any).appScreen && <AppScreenMock config={(item as any).appScreen} />}
        </>
      );
    }

    if (item.type === "image") {
      return <AnimatedImage item={item} durationInFrames={duration} fps={fps} />;
    }

    if (item.type === "video") {
      return <CinematicVideoScene item={item} durationInFrames={duration} fps={fps} />;
    }

    if (item.type === "three-d-scene") {
      return <ThreeDStoryScene item={item} durationInFrames={duration} />;
    }

    return null;
  };

  const visualItems = items.filter(isVisualItem);
  const nonVisualItems = items.filter((item) => !isVisualItem(item));
  const defaultTransition: SceneTransitionConfig | undefined = activeTimeline.defaultTransition;
  const hasTransitions =
    visualItems.length > 1 &&
    (Boolean(defaultTransition && defaultTransition.type && defaultTransition.type !== "none") ||
      visualItems.some((v: any, idx: number) => idx > 0 && v.transition?.type && v.transition.type !== "none"));

  return (
    <AbsoluteFill style={{ backgroundColor: isTransparent ? "transparent" : "#0b0c10" }}>
      {hasTransitions ? (
        <>
          <TransitionSeries>
            {visualItems.map((item, idx) => {
              const duration = toFrames((item as any).duration ?? 5);
              const incoming: SceneTransitionConfig | undefined =
                idx > 0 ? ((item as any).transition || defaultTransition) : undefined;
              const transFrames = incoming?.durationFrames ?? 12;

              return (
                <React.Fragment key={`ts-${idx}`}>
                  {incoming && incoming.type !== "none" && (
                    <TransitionSeries.Transition
                      presentation={resolveTransitionPresentation(incoming, compWidth, compHeight)}
                      timing={
                        incoming.timing === "spring"
                          ? springTiming({ config: { damping: 200 }, durationInFrames: transFrames })
                          : linearTiming({ durationInFrames: transFrames })
                      }
                    />
                  )}
                  <TransitionSeries.Sequence durationInFrames={duration}>
                    {renderVisualContent(item, duration)}
                  </TransitionSeries.Sequence>
                </React.Fragment>
              );
            })}
          </TransitionSeries>

          {nonVisualItems.map((item, index) => {
            const from = toFrames((item as any).start ?? 0);
            const duration = toFrames((item as any).duration ?? 5);

            if (
              item.type === "audio" ||
              item.type === "voiceover" ||
              item.type === "bgm" ||
              item.type === "sfx"
            ) {
              return (
                <Sequence key={`audio-${index}`} from={from} durationInFrames={duration}>
                  <Audio src={staticFile(item.src)} volume={item.volume ?? 1} />
                </Sequence>
              );
            }

            if (item.type === "caption" || item.type === "text") {
              return (
                <Sequence key={`caption-${index}`} from={from} durationInFrames={duration}>
                  <CaptionOverlay item={item} durationInFrames={duration} />
                </Sequence>
              );
            }

            return null;
          })}
        </>
      ) : (
        items.map((item, index) => {
          const from = toFrames((item as any).start ?? 0);
          const duration = toFrames((item as any).duration ?? 5);

          if (isVisualItem(item)) {
            return (
              <Sequence key={`visual-${index}`} from={from} durationInFrames={duration}>
                {renderVisualContent(item, duration)}
              </Sequence>
            );
          }

          // Audio track (Voiceover / BGM / SFX)
          if (
            item.type === "audio" ||
            item.type === "voiceover" ||
            item.type === "bgm" ||
            item.type === "sfx"
          ) {
            return (
              <Sequence key={`audio-${index}`} from={from} durationInFrames={duration}>
                <Audio src={staticFile(item.src)} volume={item.volume ?? 1} />
              </Sequence>
            );
          }

          // Subtitles / Captions
          if (item.type === "caption" || item.type === "text") {
            return (
              <Sequence key={`caption-${index}`} from={from} durationInFrames={duration}>
                <CaptionOverlay item={item} durationInFrames={duration} />
              </Sequence>
            );
          }

          return null;
        })
      )}

      {/* Global Sound Effects Track (pops, whooshes, coins, chimes ducked below VO) */}
      {
        (activeTimeline.soundEffects as any)?.map((sfx: any, sfxIdx: number) => {
          const sfxFrom = sfx.frame ?? toFrames(sfx.start ?? 0);
          const sfxDuration = sfx.durationInFrames ?? toFrames(sfx.duration ?? 1);
          return (
            <Sequence key={`sfx-${sfxIdx}`} from={sfxFrom} durationInFrames={sfxDuration}>
              <Audio src={staticFile(sfx.src)} volume={sfx.volume ?? 0.25} />
            </Sequence>
          );
        })
      }
      {/* Top Retention Progress Bar across entire video (ViralForge) */}
      <TopProgressBar config={activeTimeline.progressBar} />

      {/* Cinematic Edge Vignette (Vibha-Ramprakash/claude-video-effects) */}
      <CinematicOverlay enabled={isTransparent ? false : (activeTimeline.cinematicOverlay ?? true)} />

      {/* Technical Cyberpunk HUD Overlay across whole timeline */}
      {activeTimeline.cyberHud && (
        <CyberHudOverlay
          config={typeof activeTimeline.cyberHud === "object" ? activeTimeline.cyberHud : undefined}
        />
      )}

      {/* Global Audio-Reactive Visualizer across whole timeline */}
      {activeTimeline.audioVisualizer && (
        <AudioVisualizer config={activeTimeline.audioVisualizer} />
      )}

      {/* Smart BGM Auto-Ducking Background Music (HRuiCcc/RuiC-motion-reel) */}
      {activeTimeline.bgm?.src && (
        <DuckedBgmTrack
          src={activeTimeline.bgm.src}
          baseVolume={activeTimeline.bgm.volume ?? 0.32}
          duckedVolume={activeTimeline.bgm.duckedVolume ?? 0.08}
          autoDucking={activeTimeline.bgm.autoDucking !== false}
          voiceIntervals={activeTimeline.voiceIntervals ?? []}
        />
      )}
    </AbsoluteFill>
  );
};
