import React from "react";
import { Composition } from "remotion";
import { loadFont } from "@remotion/google-fonts/HindSiliguri";
import timelineData from "./timeline.json";
import { Video } from "./Video";

// Load Google Font Hind Siliguri for pixel-perfect Bengali typography
export const { fontFamily: hindSiliguri } = loadFont();

const timeline = timelineData as any;

const getDuration = (): number => {
  if (timeline.durationInFrames) return timeline.durationInFrames;
  if (timeline.composition?.durationInFrames) return timeline.composition.durationInFrames;
  if (Array.isArray(timeline.scenes)) {
    return timeline.scenes.reduce(
      (acc: number, s: any) => acc + (s.durationInFrames || 0),
      0
    );
  }
  return 300;
};

const getWidth = (): number =>
  timeline.width || timeline.composition?.width || 1080;

const getHeight = (): number =>
  timeline.height || timeline.composition?.height || 1920;

const getFps = (): number =>
  timeline.fps || timeline.composition?.fps || 30;

export const Root: React.FC = () => (
  <>
    {/* 1. Default / Config-driven Composition */}
    <Composition
      id="Main"
      component={Video}
      width={getWidth()}
      height={getHeight()}
      fps={getFps()}
      durationInFrames={getDuration()}
    />

    {/* 2. 9:16 Vertical Composition (YouTube Shorts / Instagram Reels / TikTok) */}
    <Composition
      id="Vertical"
      component={Video}
      width={1080}
      height={1920}
      fps={getFps()}
      durationInFrames={getDuration()}
    />

    {/* 3. 16:9 Widescreen Composition (YouTube Standard Landscape HD) */}
    <Composition
      id="Landscape"
      component={Video}
      width={1920}
      height={1080}
      fps={getFps()}
      durationInFrames={getDuration()}
    />

    {/* 4. Transparent Alpha Overlay Composition (WebM VP9 with Alpha / ProRes 4444) */}
    <Composition
      id="AlphaOverlay"
      component={Video}
      width={getWidth()}
      height={getHeight()}
      fps={getFps()}
      durationInFrames={getDuration()}
      defaultProps={{
        isTransparent: true,
      }}
    />
  </>
);
