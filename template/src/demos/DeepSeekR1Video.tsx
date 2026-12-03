import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CyberHudOverlay } from "../overlays/CyberHudOverlay";
import { CinemaVfxLayer } from "../overlays/CinemaVfxLayer";
import { KineticText } from "../overlays/KineticText";
import { SubtitlePill } from "../overlays/SubtitlePill";
import { CountUpNumber } from "../interactive/CountUpNumber";
import { DeviceMockup } from "../interactive/DeviceMockup";
import { CodeShowcase } from "../interactive/CodeShowcase";
import { AudioVisualizer } from "../interactive/AudioVisualizer";
import { ParticleBurst } from "../interactive/ParticleBurst";
import { ThreeDShowcase } from "../interactive/ThreeDShowcase";
import { BentoShowcase } from "../interactive/BentoShowcase";
import { AnimatedCursor } from "../interactive/AnimatedCursor";
import { ShotcraftCamera } from "../interactive/ShotcraftCamera";
import { AnimatedDiagram } from "../interactive/AnimatedDiagram";

const SCENES = [
  { id: "d01", startSec: 0.0, durationSec: 11.03, accent: "#EF4444", text: "January 2025. In a single weekend, a small Chinese AI lab erased nearly $600B from Nvidia's market cap." },
  { id: "d02", startSec: 11.03, durationSec: 9.23, accent: "#38BDF8", text: "They called it DeepSeek R1—an open-source reasoning model that matched OpenAI o1 at a fraction of the cost." },
  { id: "d03", startSec: 20.26, durationSec: 9.57, accent: "#F59E0B", text: "For years, Silicon Valley believed only one rule mattered: whoever spends more billions on GPUs wins." },
  { id: "d04", startSec: 29.83, durationSec: 9.09, accent: "#F59E0B", text: "Training frontier models cost upwards of $100M, locked behind closed APIs and massive data centers." },
  { id: "d05", startSec: 38.92, durationSec: 9.78, accent: "#10B981", text: "Then DeepSeek published their paper. Their reported training cost for the base V3 model? Just $5.6 million." },
  { id: "d06", startSec: 48.7, durationSec: 9.25, accent: "#38BDF8", text: "How did they pull it off under strict US chip export bans, using older H800 GPUs instead of cutting-edge hardware?" },
  { id: "d07", startSec: 57.95, durationSec: 11.94, accent: "#10B981", text: "First: Mixture of Experts. Instead of activating all 671B parameters per token, R1 only wakes 37B." },
  { id: "d08", startSec: 69.89, durationSec: 9.73, accent: "#38BDF8", text: "Second: Multi-Head Latent Attention. It compresses the memory cache by over 90%, slashing VRAM bottlenecks." },
  { id: "d09", startSec: 79.62, durationSec: 11.22, accent: "#A855F7", text: "Third: Pure Reinforcement Learning. Instead of expensive human-labeled data, DeepSeek let the model teach itself." },
  { id: "d10", startSec: 90.84, durationSec: 10.26, accent: "#10B981", text: "When R1 hit math, coding, and logic benchmarks, it scored 97% on MATH-500." },
  { id: "d11", startSec: 101.1, durationSec: 12.57, accent: "#10B981", text: "Even more shocking was the API price. OpenAI o1 charged $60 per million output tokens. DeepSeek charged $2.19." },
  { id: "d12", startSec: 113.67, durationSec: 9.25, accent: "#38BDF8", text: "And because the weights were open-source under an MIT license, developers worldwide ran it on local hardware." },
  { id: "d13", startSec: 122.92, durationSec: 10.14, accent: "#38BDF8", text: "Within 72 hours, DeepSeek shot to #1 on the Apple App Store, overtaking ChatGPT across the United States." },
  { id: "d14", startSec: 133.06, durationSec: 10.77, accent: "#EF4444", text: "Wall Street panicked. On Monday morning, Nvidia plunged 17%—the largest single-day value drop in history." },
  { id: "d15", startSec: 143.83, durationSec: 10.62, accent: "#10B981", text: "Tech giants scrambled. Microsoft, AWS, and Perplexity immediately integrated R1 into their cloud platforms." },
  { id: "d16", startSec: 154.45, durationSec: 7.38, accent: "#F59E0B", text: "The lesson was unmistakable: efficiency and algorithmic breakthroughs now beat brute-force compute." },
  { id: "d17", startSec: 161.83, durationSec: 7.5, accent: "#10B981", text: "Open-source AI is no longer playing catch-up. It is setting the pace for the entire industry." },
  { id: "d18", startSec: 169.33, durationSec: 7.77, accent: "#38BDF8", text: "The $600B wake-up call proved one thing: the future of AI belongs to the builders." },
];

export const DeepSeekR1Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeIndex = Math.max(
    0,
    SCENES.findIndex(
      (s) => currentTime >= s.startSec && currentTime < s.startSec + s.durationSec
    )
  );
  const activeScene = SCENES[activeIndex] || SCENES[SCENES.length - 1];

  const beatPhase = (frame % 15) / 15;
  const beatScale = 1 + Math.exp(-beatPhase * 5) * 0.015;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060913", overflow: "hidden" }}>
      <Audio src={staticFile("audio/deepseek-r1/bgm.wav")} volume={0.2} />
      {SCENES.map((s, idx) => (
        <Sequence
          key={s.id}
          from={Math.round(s.startSec * fps)}
          durationInFrames={Math.round(s.durationSec * fps)}
        >
          <Audio src={staticFile(`audio/deepseek-r1/vo-${idx + 1}.mp3`)} volume={1} />
        </Sequence>
      ))}

      {/* Rich Glowing Cyber Grid Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle at 50% 42%, ${activeScene.accent}33, transparent 62%), linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 64px 64px, 64px 64px",
          transform: `scale(${beatScale})`,
        }}
      />

      {/* Scene 1: $600B Erased + 3D Torus */}
      <Sequence from={Math.round(SCENES[0].startSec * fps)} durationInFrames={Math.round(SCENES[0].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 0.55 }}>
            <ThreeDShowcase variant="torus" accentColor="#EF4444" secondaryColor="#F59E0B" width={900} height={700} rotationSpeed={1.5} />
          </div>
          <CountUpNumber config={{ from: 0, to: 600, prefix: "$", suffix: "B ERASED", durationFrames: 50 }} />
          <div style={{ marginTop: 20 }}>
            <KineticText text="THE DEEPSEEK R1 SHOCKWAVE" style={{ fontSize: 54, fontWeight: 900, color: "#FFFFFF" }} />
          </div>
          <ParticleBurst x={960} y={540} color="#EF4444" />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 2: DeepSeek R1 Intro */}
      <Sequence from={Math.round(SCENES[1].startSec * fps)} durationInFrames={Math.round(SCENES[1].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <KineticText text="DEEPSEEK R1" style={{ fontSize: 120, fontWeight: 900, color: "#38BDF8" }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="OPEN-SOURCE REASONING MODEL" style={{ fontSize: 44, fontWeight: 700, color: "#E2E8F0" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 3 & 4: Silicon Valley GPU Monopoly (2.5D Tilt + Cursor Click) */}
      <Sequence from={Math.round(SCENES[2].startSec * fps)} durationInFrames={Math.round((SCENES[2].durationSec + SCENES[3].durationSec) * fps)}>
        <ShotcraftCamera config={{ preset: "2.5d_tilt", intensity: 1.1 }}>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <BentoShowcase
              config={{
                title: "THE OLD SILICON VALLEY RULE",
                badge: "CLOSED AI",
                position: { top: 160, width: 1180 },
                cards: [
                  { title: "Frontier Training Cost", value: "$100M+", delta: "Closed APIs", accentColor: "#F59E0B", chartPoints: [20, 40, 65, 85, 100], span: 2 },
                  { title: "Hardware", value: "H100 Clusters", delta: "Billions Spent", accentColor: "#EF4444", chartPoints: [10, 30, 55, 80, 95] },
                  { title: "Access", value: "Paywalled", delta: "Proprietary", accentColor: "#94A3B8", chartPoints: [50, 50, 50, 50, 50] },
                ],
              }}
            />
          </AbsoluteFill>
        </ShotcraftCamera>
        <AnimatedCursor config={{ startX: 1600, startY: 950, targetX: 720, targetY: 360, clickFrame: 35 }} />
      </Sequence>

      {/* Scene 5: $5.6M Training Cost */}
      <Sequence from={Math.round(SCENES[4].startSec * fps)} durationInFrames={Math.round(SCENES[4].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <CountUpNumber config={{ from: 100, to: 5.6, prefix: "$", suffix: "M", durationFrames: 55 }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="REPORTED V3 TRAINING COST" style={{ fontSize: 48, fontWeight: 800, color: "#10B981" }} />
          </div>
          <ParticleBurst x={960} y={540} color="#10B981" />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 6: US Chip Export Bans + 3D Cube */}
      <Sequence from={Math.round(SCENES[5].startSec * fps)} durationInFrames={Math.round(SCENES[5].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 0.5 }}>
            <ThreeDShowcase variant="cube" accentColor="#38BDF8" secondaryColor="#10B981" width={850} height={650} rotationSpeed={1.3} />
          </div>
          <KineticText text="OLDER H800 GPUS" style={{ fontSize: 96, fontWeight: 900, color: "#FFFFFF" }} />
          <div style={{ marginTop: 20 }}>
            <KineticText text="UNDER STRICT EXPORT BANS" style={{ fontSize: 42, fontWeight: 700, color: "#38BDF8" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 7: Mixture of Experts (Interactive Diagram + Code + Cursor) */}
      <Sequence from={Math.round(SCENES[6].startSec * fps)} durationInFrames={Math.round(SCENES[6].durationSec * fps)}>
        <ShotcraftCamera config={{ preset: "float_perspective", intensity: 1.0 }}>
          <AbsoluteFill>
            <AnimatedDiagram
              config={{
                title: "MIXTURE OF EXPERTS (MoE) ROUTING",
                badge: "37B ACTIVE / 671B TOTAL",
                direction: "horizontal",
                accentColor: "#10B981",
                position: { top: 110, width: 1120 },
                nodes: [
                  { id: "in", label: "Input Token", sublabel: "Query", color: "#38BDF8" },
                  { id: "gate", label: "Router Gate", sublabel: "Top-K Select", color: "#F59E0B" },
                  { id: "exp", label: "Active Experts", sublabel: "37B Params", color: "#10B981" },
                ],
                edges: [
                  { from: "in", to: "gate", label: "Route" },
                  { from: "gate", to: "exp", label: "94% Skipped" },
                ],
              }}
            />
            <CodeShowcase
              config={{
                title: "mixture_of_experts.ts",
                language: "typescript",
                typewriter: true,
                highlightLines: [2, 3],
                position: { top: 470, width: 1080 },
                code: [
                  "const totalParams = 671_000_000_000; // 671B",
                  "const activePerToken = 37_000_000_000; // Only 37B!",
                  "const efficiencyGain = totalParams / activePerToken;",
                ],
              }}
            />
          </AbsoluteFill>
        </ShotcraftCamera>
        <AnimatedCursor config={{ startX: 1650, startY: 920, targetX: 960, targetY: 590, clickFrame: 42 }} />
      </Sequence>

      {/* Scene 8: Multi-Head Latent Attention */}
      <Sequence from={Math.round(SCENES[7].startSec * fps)} durationInFrames={Math.round(SCENES[7].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <CountUpNumber config={{ from: 0, to: 90, suffix: "%+ COMPRESSED", durationFrames: 45 }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="MULTI-HEAD LATENT ATTENTION" style={{ fontSize: 48, fontWeight: 800, color: "#38BDF8" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 9: Pure Reinforcement Learning + 3D Prism */}
      <Sequence from={Math.round(SCENES[8].startSec * fps)} durationInFrames={Math.round(SCENES[8].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", opacity: 0.55 }}>
            <ThreeDShowcase variant="prism" accentColor="#A855F7" secondaryColor="#38BDF8" width={860} height={660} rotationSpeed={1.6} />
          </div>
          <KineticText text="PURE REINFORCEMENT LEARNING" style={{ fontSize: 78, fontWeight: 900, color: "#FFFFFF" }} />
          <div style={{ marginTop: 20 }}>
            <KineticText text="SELF-TAUGHT STEP-BY-STEP REASONING" style={{ fontSize: 38, fontWeight: 700, color: "#A855F7" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 10: 97% MATH-500 */}
      <Sequence from={Math.round(SCENES[9].startSec * fps)} durationInFrames={Math.round(SCENES[9].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <CountUpNumber config={{ from: 0, to: 97, suffix: "% MATH-500", durationFrames: 45 }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="FRONTIER BENCHMARK PARITY" style={{ fontSize: 44, fontWeight: 800, color: "#10B981" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 11: API Price Bento ($60 vs $2.19) + Dolly Zoom + Cursor */}
      <Sequence from={Math.round(SCENES[10].startSec * fps)} durationInFrames={Math.round(SCENES[10].durationSec * fps)}>
        <ShotcraftCamera config={{ preset: "dolly_zoom", intensity: 1.0 }}>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <BentoShowcase
              config={{
                title: "API PRICE PER 1M OUTPUT TOKENS",
                badge: "96% CHEAPER",
                position: { top: 170, width: 1140 },
                cards: [
                  { title: "OpenAI o1", value: "$60.00", delta: "Closed API", accentColor: "#EF4444", chartPoints: [60, 60, 60, 60, 60] },
                  { title: "DeepSeek R1", value: "$2.19", delta: "MIT Open-Source", accentColor: "#10B981", chartPoints: [60, 35, 15, 5, 2.19] },
                ],
              }}
            />
          </AbsoluteFill>
        </ShotcraftCamera>
        <AnimatedCursor config={{ startX: 400, startY: 920, targetX: 1120, targetY: 420, clickFrame: 38 }} />
      </Sequence>

      {/* Scene 12: MIT Open-Source Local Run */}
      <Sequence from={Math.round(SCENES[11].startSec * fps)} durationInFrames={Math.round(SCENES[11].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <CodeShowcase
            config={{
              title: "local_deploy.sh",
              language: "bash",
              typewriter: true,
              highlightLines: [1],
              position: { top: 190, width: 960 },
              code: [
                "ollama run deepseek-r1:32b",
                "# License: MIT | Running 100% locally",
              ],
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 13: #1 App Store DeviceMockup + Cursor Click */}
      <Sequence from={Math.round(SCENES[12].startSec * fps)} durationInFrames={Math.round(SCENES[12].durationSec * fps)}>
        <ShotcraftCamera config={{ preset: "hero_reveal", intensity: 1.0 }}>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <DeviceMockup>
              <div style={{ width: "100%", height: "100%", background: "#0F172A", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", color: "#38BDF8", fontSize: 42, fontWeight: 900 }}>
                #1 APP STORE (US)
              </div>
            </DeviceMockup>
          </AbsoluteFill>
        </ShotcraftCamera>
        <AnimatedCursor config={{ startX: 1550, startY: 900, targetX: 960, targetY: 540, clickFrame: 32 }} />
      </Sequence>

      {/* Scene 14: Nvidia -17% */}
      <Sequence from={Math.round(SCENES[13].startSec * fps)} durationInFrames={Math.round(SCENES[13].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <CountUpNumber config={{ from: 0, to: -17, suffix: "% NVIDIA", durationFrames: 45 }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="LARGEST SINGLE-DAY DROP IN HISTORY" style={{ fontSize: 44, fontWeight: 800, color: "#EF4444" }} />
          </div>
          <ParticleBurst x={960} y={540} color="#EF4444" />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 15: Cloud Giants Integrated */}
      <Sequence from={Math.round(SCENES[14].startSec * fps)} durationInFrames={Math.round(SCENES[14].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <KineticText text="MICROSOFT • AWS • PERPLEXITY" style={{ fontSize: 64, fontWeight: 900, color: "#10B981" }} />
          <div style={{ marginTop: 32, width: 860 }}>
            <AudioVisualizer />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 16 & 17: Efficiency Beats Brute Force */}
      <Sequence from={Math.round(SCENES[15].startSec * fps)} durationInFrames={Math.round((SCENES[15].durationSec + SCENES[16].durationSec) * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <KineticText text="EFFICIENCY > BRUTE FORCE" style={{ fontSize: 88, fontWeight: 900, color: "#F59E0B" }} />
          <div style={{ marginTop: 24 }}>
            <KineticText text="OPEN-SOURCE SETS THE PACE" style={{ fontSize: 44, fontWeight: 700, color: "#10B981" }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 18: Finale */}
      <Sequence from={Math.round(SCENES[17].startSec * fps)} durationInFrames={Math.round(SCENES[17].durationSec * fps)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <KineticText text="THE FUTURE BELONGS TO BUILDERS" style={{ fontSize: 72, fontWeight: 900, color: "#38BDF8" }} />
          <ParticleBurst x={960} y={540} color="#10B981" />
        </AbsoluteFill>
      </Sequence>

      <CyberHudOverlay
        config={{
          enabled: true,
          accentColor: activeScene.accent,
          showTimecode: true,
          showWaveform: true,
          label: "DEEPSEEK_R1 // TECH_ANALYSIS",
        }}
      />
      <CinemaVfxLayer item={{ flashIn: { frames: 5 }, vignette: true }} />
      <SubtitlePill text={activeScene.text} sceneIndex={activeIndex} />
    </AbsoluteFill>
  );
};
