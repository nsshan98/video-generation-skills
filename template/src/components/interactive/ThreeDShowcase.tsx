import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ThreeDVariant = "device" | "cube" | "torus" | "prism";

export interface ThreeDShowcaseProps {
  variant?: ThreeDVariant;
  accentColor?: string;
  secondaryColor?: string;
  width?: number;
  height?: number;
  rotationSpeed?: number;
}

const ThreeDObject: React.FC<{
  variant: ThreeDVariant;
  accentColor: string;
  secondaryColor: string;
  rotationSpeed: number;
}> = ({ variant, accentColor, secondaryColor, rotationSpeed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
  });

  const scale = interpolate(entrance, [0, 1], [0.2, 1]);
  const rotY = (frame / fps) * rotationSpeed;
  const rotX = Math.sin((frame / fps) * 1.2) * 0.25;

  if (variant === "device") {
    return (
      <group scale={scale} rotation={[rotX * 0.6, rotY, 0]}>
        {/* Phone chassis */}
        <mesh>
          <boxGeometry args={[1.4, 2.8, 0.14]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Glowing screen */}
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[1.24, 2.6]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45}
            roughness={0.15}
          />
        </mesh>
      </group>
    );
  }

  if (variant === "torus") {
    return (
      <mesh scale={scale} rotation={[rotX + 0.5, rotY, 0]}>
        <torusKnotGeometry args={[0.9, 0.28, 128, 32]} />
        <meshStandardMaterial
          color={accentColor}
          metalness={0.65}
          roughness={0.2}
          emissive={secondaryColor}
          emissiveIntensity={0.15}
        />
      </mesh>
    );
  }

  if (variant === "prism") {
    return (
      <mesh scale={scale} rotation={[rotX, rotY, 0]}>
        <octahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial
          color={accentColor}
          metalness={0.5}
          roughness={0.25}
          wireframe={false}
        />
      </mesh>
    );
  }

  return (
    <mesh scale={scale} rotation={[rotX, rotY, 0]}>
      <boxGeometry args={[1.6, 1.6, 1.6]} />
      <meshStandardMaterial color={accentColor} metalness={0.55} roughness={0.25} />
    </mesh>
  );
};

/**
 * Deterministic, frame-synced 3D showcase powered by Three.js + React Three Fiber + @remotion/three.
 */
export const ThreeDShowcase: React.FC<ThreeDShowcaseProps> = ({
  variant = "device",
  accentColor = "#22c55e",
  secondaryColor = "#3b82f6",
  width = 640,
  height = 640,
  rotationSpeed = 0.85,
}) => {
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0, 4.6], fov: 45 }}
      style={{ backgroundColor: "transparent" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} />
      <pointLight position={[-4, -3, 3]} intensity={1.1} color={secondaryColor} />
      <ThreeDObject
        variant={variant}
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        rotationSpeed={rotationSpeed}
      />
    </ThreeCanvas>
  );
};
