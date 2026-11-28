import React, { useEffect, useState } from "react";
import { Img, continueRender, delayRender, useCurrentFrame } from "remotion";
import type { DiceBearCollection } from "./characterPresets";

export interface DiceBearAvatarProps {
  collection?: DiceBearCollection;
  seed: string;
  bg?: string;
  scale?: number;
  flip?: boolean;
  isSpeaking?: boolean;
  isSeated?: boolean;
  displayName?: string;
}

const svgCache = new Map<string, string>();

async function buildDiceBearUri(
  collection: DiceBearCollection,
  seed: string,
  bg: string | undefined,
  flip: boolean
): Promise<string> {
  const key = `${collection}:${seed}:${bg || ""}:${flip}`;
  const cached = svgCache.get(key);
  if (cached) return cached;

  const { createAvatar } = await import("@dicebear/core");
  let style: any;
  switch (collection) {
    case "notionists":
      style = await import("@dicebear/notionists");
      break;
    case "avataaars":
      style = await import("@dicebear/avataaars");
      break;
    case "open-peeps":
      style = await import("@dicebear/open-peeps");
      break;
    case "micah":
    default:
      style = await import("@dicebear/micah");
      break;
  }

  const avatar = createAvatar(style, {
    seed,
    flip,
    size: 320,
    backgroundColor: bg ? [bg.replace("#", "")] : ["0f172a"],
    backgroundType: ["solid"],
  });
  const uri = avatar.toDataUri();
  svgCache.set(key, uri);
  return uri;
}

export const DiceBearAvatar: React.FC<DiceBearAvatarProps> = ({
  collection = "micah",
  seed,
  bg,
  scale = 1.0,
  flip = false,
  isSpeaking,
  isSeated,
  displayName,
}) => {
  const frame = useCurrentFrame();
  const cacheKey = `${collection}:${seed}:${bg || ""}:${flip}`;
  const [dataUri, setDataUri] = useState<string | null>(() => svgCache.get(cacheKey) ?? null);
  const [handle] = useState(() =>
    svgCache.has(cacheKey) ? null : delayRender("Generating DiceBear SVG avatar")
  );

  useEffect(() => {
    if (svgCache.has(cacheKey)) {
      setDataUri(svgCache.get(cacheKey)!);
      if (handle !== null) continueRender(handle);
      return;
    }

    let cancelled = false;
    buildDiceBearUri(collection, seed, bg, flip)
      .then((uri) => {
        if (!cancelled) {
          setDataUri(uri);
          if (handle !== null) continueRender(handle);
        }
      })
      .catch(() => {
        if (!cancelled && handle !== null) continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, collection, seed, bg, flip, handle]);

  if (!dataUri) return null;

  const breathY = isSeated ? 0 : Math.sin(frame * 0.05) * 1.8;
  const speakPulse = isSpeaking ? 1 + Math.abs(Math.sin(frame * 0.45)) * 0.035 : 1;

  return (
    <div
      style={{
        transform: `scale(${scale * speakPulse}) translateY(${breathY}px)`,
        transformOrigin: displayName ? "bottom center" : "center center",
        width: displayName ? 300 : 260,
        height: displayName ? 360 : 260,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: displayName ? "flex-end" : "center",
        position: "relative",
      }}
    >
      <div
        style={{
          width: 260,
          height: 260,
          borderRadius: "50%",
          overflow: "hidden",
          border: isSpeaking ? "5px solid #22C55E" : "4px solid #334155",
          boxShadow: isSpeaking
            ? "0 0 32px rgba(34, 197, 94, 0.55), 0 18px 40px rgba(0,0,0,0.65)"
            : "0 18px 40px rgba(0,0,0,0.65)",
          backgroundColor: bg || "#0f172a",
        }}
      >
        <Img src={dataUri} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {displayName && (
        <div
          style={{
            marginTop: 10,
            padding: "4px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: `1.5px solid ${isSpeaking ? "#22C55E" : "#475569"}`,
            color: "#F8FAFC",
            fontSize: 16,
            fontWeight: 800,
            fontFamily: "'Hind Siliguri', sans-serif",
          }}
        >
          {displayName}
        </div>
      )}
    </div>
  );
};
