import React from "react";
import { AudioVisualizer, AudioVisualizerConfig } from "./AudioVisualizer";
import { LottieOverlay, LottieOverlayConfig } from "./LottieOverlay";
import { InteractivePollCard, InteractivePollConfig } from "./InteractivePollCard";
import { BentoShowcase, BentoShowcaseConfig } from "./BentoShowcase";
import { CodeShowcase, CodeShowcaseConfig } from "./CodeShowcase";
import { InteractiveMapPin, InteractiveMapPinConfig } from "./InteractiveMapPin";
import { WhiteboardSketch, WhiteboardSketchConfig } from "./WhiteboardSketch";
import { AnimatedDiagram, AnimatedDiagramConfig } from "./AnimatedDiagram";
import { AudiogramCard, AudiogramCardConfig } from "./AudiogramCard";

export interface ExtendedInteractiveProps {
  audioVisualizer?: AudioVisualizerConfig;
  lottie?: LottieOverlayConfig;
  pollCard?: InteractivePollConfig;
  bentoShowcase?: BentoShowcaseConfig;
  codeShowcase?: CodeShowcaseConfig;
  mapPin?: InteractiveMapPinConfig;
  whiteboard?: WhiteboardSketchConfig;
  diagram?: AnimatedDiagramConfig;
  audiogram?: AudiogramCardConfig;
}

/**
 * Shared zero-overhead overlay layer for advanced interactive modules.
 * Only mounts components whose JSON config is explicitly present on the scene.
 */
export const InteractiveEffectsLayer: React.FC<ExtendedInteractiveProps> = ({
  audioVisualizer,
  lottie,
  pollCard,
  bentoShowcase,
  codeShowcase,
  mapPin,
  whiteboard,
  diagram,
  audiogram,
}) => {
  return (
    <>
      {bentoShowcase && <BentoShowcase config={bentoShowcase} />}
      {codeShowcase && <CodeShowcase config={codeShowcase} />}
      {pollCard && <InteractivePollCard config={pollCard} />}
      {mapPin && <InteractiveMapPin config={mapPin} />}
      {whiteboard && <WhiteboardSketch config={whiteboard} />}
      {diagram && <AnimatedDiagram config={diagram} />}
      {audiogram && <AudiogramCard config={audiogram} />}
      {lottie && <LottieOverlay config={lottie} />}
      {audioVisualizer && <AudioVisualizer config={audioVisualizer} />}
    </>
  );
};
