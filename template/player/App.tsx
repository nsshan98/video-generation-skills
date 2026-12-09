import React, { useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Video } from "../src/Video";
import timelineData from "../src/timeline.json";

const timeline = timelineData as any;
const fps = timeline.fps || 30;
const width = timeline.width || 1080;
const height = timeline.height || 1920;
const durationInFrames = timeline.durationInFrames || 300;
const NON_VISUAL = new Set(["audio", "bgm", "sfx", "voiceover", "caption"]);
const chapters = (timeline.items || []).filter((it: any) => !NON_VISUAL.has(it.type));

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const [playbackRate, setPlaybackRate] = useState(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 24, gap: 16 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{timeline.title || "Interactive Preview"}</h2>
      <div style={{ width: "min(92vw, 480px)", aspectRatio: `${width}/${height}`, borderRadius: 12, overflow: "hidden", border: "1px solid #1e293b" }}>
        <Player
          ref={playerRef}
          component={Video}
          durationInFrames={durationInFrames}
          compositionWidth={width}
          compositionHeight={height}
          fps={fps}
          playbackRate={playbackRate}
          controls
          loop
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* Speed Controls */}
      <div style={{ display: "flex", gap: 8 }}>
        {[1, 1.5, 2].map((spd) => (
          <button
            key={spd}
            onClick={() => setPlaybackRate(spd)}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              border: "1px solid #334155",
              background: playbackRate === spd ? "#0ea5e9" : "#1e293b",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            {spd}x
          </button>
        ))}
      </div>

      {/* Chapter Bar */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, maxWidth: 720, justifyContent: "center" }}>
        {chapters.map((ch: any, idx: number) => {
          const startFrame = Math.round((ch.start || 0) * fps);
          return (
            <button
              key={idx}
              onClick={() => playerRef.current?.seekTo(startFrame)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#e2e8f0",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Scene {idx + 1} ({(ch.start || 0).toFixed(1)}s)
            </button>
          );
        })}
      </div>
    </div>
  );
};
