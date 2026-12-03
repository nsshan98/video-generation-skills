import React from "react";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeDSceneItem, ShotDirectorPreset } from "../../timelineTypes";
import { SubtitlePill } from "../overlays";

const CameraRig: React.FC<{
  preset: ShotDirectorPreset;
  durationInFrames: number;
}> = ({ preset, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Update Three.js camera every frame via useThree-free approach: group transform on world or R3F useFrame
  return null;
};

const Stickman3D: React.FC<{
  color: string;
  position: [number, number, number];
  isSpeaking?: boolean;
  mood?: string;
  phaseOffset?: number;
}> = ({ color, position, isSpeaking = false, phaseOffset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps + phaseOffset;

  const talkBounce = isSpeaking ? Math.abs(Math.sin(sec * 11)) * 0.08 : Math.sin(sec * 2.2) * 0.025;
  const armWave = isSpeaking ? Math.sin(sec * 7) * 0.45 : Math.sin(sec * 2) * 0.12;
  const headTilt = isSpeaking ? Math.sin(sec * 5.5) * 0.12 : Math.sin(sec * 1.6) * 0.04;

  return (
    <group position={[position[0], position[1] + talkBounce, position[2]]}>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} rotation={[headTilt, 0, 0]} castShadow>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.05} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.1, 1.58, 0.28]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#090d16" />
      </mesh>
      <mesh position={[0.1, 1.58, 0.28]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#090d16" />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <capsuleGeometry args={[0.13, 0.72, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.15} />
      </mesh>
      {/* Left Arm */}
      <mesh position={[-0.32, 0.85, 0]} rotation={[0, 0, 0.35 + armWave]} castShadow>
        <capsuleGeometry args={[0.065, 0.55, 6, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
      {/* Right Arm */}
      <mesh position={[0.32, 0.85, 0]} rotation={[0, 0, -0.35 - armWave]} castShadow>
        <capsuleGeometry args={[0.065, 0.55, 6, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
      {/* Left Leg */}
      <mesh position={[-0.14, 0.02, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.62, 6, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      {/* Right Leg */}
      <mesh position={[0.14, 0.02, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.62, 6, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
    </group>
  );
};

const BlockyCharacter3D: React.FC<{
  color: string;
  position: [number, number, number];
  isSpeaking?: boolean;
}> = ({ color, position, isSpeaking = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const hop = isSpeaking ? Math.abs(Math.sin(sec * 9)) * 0.1 : Math.sin(sec * 2) * 0.02;
  const armSwing = isSpeaking ? Math.sin(sec * 8) * 0.5 : 0.1;

  return (
    <group position={[position[0], position[1] + hop, position[2]]}>
      {/* Blocky Head */}
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[0.56, 0.56, 0.56]} />
        <meshStandardMaterial color="#fde68a" roughness={0.5} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.12, 1.6, 0.29]}>
        <boxGeometry args={[0.08, 0.1, 0.02]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.12, 1.6, 0.29]}>
        <boxGeometry args={[0.08, 0.1, 0.02]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.68, 0.8, 0.36]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.48, 0.82, 0]} rotation={[armSwing, 0, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.24]} />
        <meshStandardMaterial color="#fde68a" roughness={0.5} />
      </mesh>
      <mesh position={[0.48, 0.82, 0]} rotation={[-armSwing, 0, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.24]} />
        <meshStandardMaterial color="#fde68a" roughness={0.5} />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.17, 0.05, 0]}>
        <boxGeometry args={[0.28, 0.72, 0.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0.17, 0.05, 0]}>
        <boxGeometry args={[0.28, 0.72, 0.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
    </group>
  );
};

const GeoGlobe3D: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rotY = (frame / fps) * 0.45;
  return (
    <group position={[0, 0.6, 0]} rotation={[0.2, rotY, 0]}>
      <mesh>
        <sphereGeometry args={[1.45, 32, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.47, 20, 20]} />
        <meshStandardMaterial color={accent} wireframe emissive={accent} emissiveIntensity={0.45} />
      </mesh>
      {/* Orbital Ring */}
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.95, 0.025, 12, 64]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

export const ThreeDStoryScene: React.FC<{
  item: ThreeDSceneItem;
  durationInFrames: number;
}> = ({ item, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const accent = item.accentColor || "#38bdf8";
  const bg = item.backgroundColor || "#070b14";
  const style3d = item.style3d || "stickman";
  const preset: ShotDirectorPreset = item.cameraPreset || "orbit";

  const t = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Shot-Director deterministic world rig transform (simulates camera moves cleanly)
  let worldRotY = 0;
  let worldRotX = 0;
  let worldZ = 0;
  let worldY = -0.5;
  let worldX = 0;

  if (preset === "orbit") {
    worldRotY = interpolate(t, [0, 1], [-0.45, 0.45]);
    worldZ = interpolate(t, [0, 1], [-0.4, 0.3]);
  } else if (preset === "dolly_in") {
    worldZ = interpolate(t, [0, 1], [-1.2, 1.4]);
    worldY = interpolate(t, [0, 1], [-0.4, -0.75]);
  } else if (preset === "establishing") {
    worldZ = interpolate(t, [0, 1], [-2.2, -0.5]);
    worldRotX = interpolate(t, [0, 1], [0.22, 0.05]);
  } else if (preset === "low_angle") {
    worldRotX = -0.18;
    worldY = -0.2;
    worldZ = interpolate(t, [0, 1], [0.2, 0.8]);
  } else if (preset === "over_shoulder") {
    worldRotY = 0.55;
    worldX = -0.35;
    worldZ = interpolate(t, [0, 1], [0.2, 0.7]);
  }

  const titleSpring = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const captionText = item.subtitle || item.narration;

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.1, 5.2], fov: 44 }}
      >
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 6, 18]} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 7, 5]} intensity={1.9} />
        <pointLight position={[-4, 3, 2]} intensity={1.2} color={accent} />

        <group position={[worldX, worldY, worldZ]} rotation={[worldRotX, worldRotY, 0]}>
          {/* Studio Floor Grid */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]}>
            <planeGeometry args={[28, 28]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          <gridHelper args={[24, 24, accent, "#1e293b"]} position={[0, -0.37, 0]} />

          {style3d === "stickman" && (
            <>
              <Stickman3D
                color={accent}
                position={[item.coStar ? -0.9 : 0, 0, 0]}
                isSpeaking={true}
              />
              {item.coStar && (
                <Stickman3D
                  color="#f59e0b"
                  position={[0.9, 0, 0.2]}
                  isSpeaking={false}
                  phaseOffset={1.2}
                />
              )}
            </>
          )}

          {style3d === "blocky" && (
            <>
              <BlockyCharacter3D
                color={accent}
                position={[item.coStar ? -0.95 : 0, 0, 0]}
                isSpeaking={true}
              />
              {item.coStar && (
                <BlockyCharacter3D
                  color="#22c55e"
                  position={[0.95, 0, 0.2]}
                  isSpeaking={false}
                />
              )}
              {/* Stylized Blocky Props */}
              <mesh position={[-2.6, 0.6, -2.2]}>
                <boxGeometry args={[1.4, 2.0, 1.4]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
              <mesh position={[2.8, 0.9, -2.6]}>
                <boxGeometry args={[1.6, 2.6, 1.6]} />
                <meshStandardMaterial color="#334155" roughness={0.7} />
              </mesh>
            </>
          )}

          {style3d === "globe" && <GeoGlobe3D accent={accent} />}

          {style3d === "studio" && (
            <group position={[0, 0.7, 0]} rotation={[0.3, (frame / fps) * 0.7, 0]}>
              <mesh>
                <icosahedronGeometry args={[1.1, 1]} />
                <meshStandardMaterial color={accent} metalness={0.7} roughness={0.2} />
              </mesh>
              <mesh rotation={[Math.PI / 3, 0, 0]}>
                <torusGeometry args={[1.65, 0.05, 16, 64]} />
                <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} />
              </mesh>
            </group>
          )}
        </group>

        <CameraRig preset={preset} durationInFrames={durationInFrames} />
      </ThreeCanvas>

      {/* Top Badge & Title */}
      {(item.badge || item.title) && (
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            pointerEvents: "none",
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [-18, 0]).toFixed(1)}px)`,
          }}
        >
          {item.badge && (
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 999,
                backgroundColor: accent,
                color: "#090d16",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 900,
                fontSize: 16,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {item.badge}
            </div>
          )}
          {item.title && (
            <div
              style={{
                fontFamily: "'Hind Siliguri', 'Inter', sans-serif",
                fontSize: width > height ? 48 : 44,
                fontWeight: 900,
                color: "#ffffff",
                textShadow: "0 4px 24px rgba(0,0,0,0.8)",
                textAlign: "center",
                padding: "0 40px",
              }}
            >
              {item.title}
            </div>
          )}
        </div>
      )}

      {captionText && (
        <SubtitlePill
          text={captionText}
          words={item.words}
          highlightWords={item.highlightWords}
          bottom={75}
          durationInFrames={durationInFrames}
        />
      )}
    </AbsoluteFill>
  );
};
