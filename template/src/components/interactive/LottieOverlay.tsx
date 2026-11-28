import React, { Suspense, useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import type { LottieAnimationData } from "@remotion/lottie";

// Lazy-load @remotion/lottie (and lottie-web) so scenes without Lottie pay zero bundle/parse cost
const LazyLottie = React.lazy(() =>
  import("@remotion/lottie").then((mod) => ({ default: mod.Lottie }))
);

export interface LottieOverlayConfig {
  src?: string;
  animationData?: LottieAnimationData;
  loop?: boolean;
  playbackRate?: number;
  direction?: "forward" | "backward";
  width?: number;
  height?: number;
  scale?: number;
  position?: { top?: number; bottom?: number; left?: number; right?: number };
}

interface LottieOverlayProps {
  config?: LottieOverlayConfig;
}

const LottieOverlayInner: React.FC<{ config: LottieOverlayConfig }> = ({ config }) => {
  const [data, setData] = useState<LottieAnimationData | null>(
    config.animationData ?? null
  );
  const [handle] = useState(() =>
    config.animationData ? null : delayRender("Loading Lottie JSON")
  );

  useEffect(() => {
    if (config.animationData || !config.src) return;
    const url =
      config.src.startsWith("http://") || config.src.startsWith("https://")
        ? config.src
        : staticFile(config.src);

    let cancelled = false;
    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) {
          setData(json as LottieAnimationData);
          if (handle !== null) continueRender(handle);
        }
      })
      .catch(() => {
        if (!cancelled && handle !== null) continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [config.src, config.animationData, handle]);

  if (!data) return null;

  const w = config.width ?? 360;
  const h = config.height ?? 360;
  const pos = config.position;

  return (
    <div
      style={{
        position: "absolute",
        top: pos?.top ?? (pos?.bottom === undefined ? 280 : undefined),
        bottom: pos?.bottom,
        left: pos?.left ?? (pos?.right === undefined ? "50%" : undefined),
        right: pos?.right,
        transform: `${pos?.left === undefined && pos?.right === undefined ? "translateX(-50%) " : ""}scale(${config.scale ?? 1})`,
        width: w,
        height: h,
        zIndex: 36,
        pointerEvents: "none",
      }}
    >
      <Suspense fallback={null}>
        <LazyLottie
          animationData={data}
          loop={config.loop ?? true}
          playbackRate={config.playbackRate ?? 1}
          direction={config.direction ?? "forward"}
          style={{ width: "100%", height: "100%" }}
        />
      </Suspense>
    </div>
  );
};

export const LottieOverlay: React.FC<LottieOverlayProps> = ({ config }) => {
  if (!config || (!config.src && !config.animationData)) return null;
  return <LottieOverlayInner config={config} />;
};
