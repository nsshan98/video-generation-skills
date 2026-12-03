import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GlbHuman, usePreloadGlbHuman } from "../characters3d/GlbHuman";

const CoreSceneMesh: React.FC<{
  frame: number;
  humanData: ReturnType<typeof usePreloadGlbHuman>;
}> = ({ frame, humanData }) => {
  const { camera } = useThree();
  const animTime = frame / 30;
  const subjectZ = interpolate(frame, [0, 300], [1.8, -1.2]);

  useLayoutEffect(() => {
    if (frame < 135) {
      // Shot 1: Low-angle tracking behind walking Fresnel human toward glowing core
      const t = interpolate(frame, [0, 135], [0, 1], { extrapolateRight: "clamp" });
      camera.position.set(
        interpolate(t, [0, 1], [-0.55, 0.35]),
        1.35,
        subjectZ + 2.35
      );
      camera.lookAt(0, 1.35, -3.5);
    } else {
      // Shot 2: Smooth arc orbit around glowing core & standing silhouette
      const t = interpolate(frame, [135, 300], [0, 1], { extrapolateRight: "clamp" });
      const angle = interpolate(t, [0, 1], [-0.45, 0.65]);
      const radius = 3.8;
      camera.position.set(Math.sin(angle) * radius, 1.65, -3.5 + Math.cos(angle) * radius);
      camera.lookAt(0, 1.45, -3.5);
    }
    camera.updateMatrixWorld();
  }, [camera, frame, subjectZ]);

  return (
    <>
      <color attach="background" args={["#04070D"]} />
      <fog attach="fog" args={["#04070D", 4, 16]} />

      <ambientLight intensity={0.25} color="#1E293B" />
      <pointLight position={[0, 1.8, -3.5]} intensity={4.5} distance={10} color="#10B981" />

      {/* Reflective Dark Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#090D16" roughness={0.18} metalness={0.65} />
      </mesh>

      {/* Monolith Pillars with Emissive Neon Strips (trigger Bloom!) */}
      {[-2.4, 2.4].map((x) =>
        [-1.0, -3.5, -6.0].map((z, zi) => (
          <group key={`${x}_${zi}`} position={[x, 1.8, z]}>
            <mesh>
              <boxGeometry args={[0.7, 3.6, 0.7]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[x < 0 ? 0.36 : -0.36, 0, 0]}>
              <planeGeometry args={[0.08, 2.8]} />
              <meshBasicMaterial color="#34D399" toneMapped={false} />
            </mesh>
          </group>
        ))
      )}

      {/* Glowing Floating Core Artifact */}
      <group position={[0, 1.65 + Math.sin(animTime * 2) * 0.12, -3.5]}>
        <mesh rotation={[animTime * 0.8, animTime * 1.1, 0]}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshBasicMaterial color="#6EE7B7" toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2, animTime * 0.6, 0]}>
          <torusGeometry args={[0.95, 0.025, 12, 48]} />
          <meshBasicMaterial color="#38BDF8" toneMapped={false} />
        </mesh>
      </group>

      {/* Walking Monochromatic Fresnel Human */}
      <GlbHuman
        data={humanData}
        position={[0, 0, subjectZ]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
        animTime={animTime}
        pose={frame < 135 ? "walk" : "idle"}
        mode="fresnel_mono"
        monoBaseColor="#065F46"
        monoRimColor="#34D399"
      />

      {/* Blender-EEVEE-Style Post-Processing */}
      <EffectComposer multisampling={0}>
        <Bloom intensity={1.35} luminanceThreshold={0.45} mipmapBlur />
        <DepthOfField focusDistance={0.02} focalLength={0.035} bokehScale={3.0} />
        <Vignette eskil={false} offset={0.2} darkness={0.55} />
      </EffectComposer>
    </>
  );
};

export const PostProcessingDemoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const humanData = usePreloadGlbHuman("models/Human.glb");

  const bgmVolume = interpolate(frame, [0, 270, 300], [0.22, 0.22, 0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#04070D" }}>
      <Audio src={staticFile("audio/post-demo/bgm.mp3")} volume={bgmVolume} />
      <Sequence from={0} durationInFrames={115}>
        <Audio src={staticFile("audio/post-demo/vo-1.mp3")} volume={1.0} />
      </Sequence>
      <Sequence from={115} durationInFrames={126}>
        <Audio src={staticFile("audio/post-demo/vo-2.mp3")} volume={1.0} />
      </Sequence>

      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.55, 1.35, 4.15], fov: 42 }}
      >
        <CoreSceneMesh frame={frame} humanData={humanData} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
