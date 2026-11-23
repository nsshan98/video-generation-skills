import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface MascotRobotProps {
  scale?: number;
  mood?: "happy" | "thinking" | "excited" | "waving";
  style?: React.CSSProperties;
}

export const MascotRobot: React.FC<MascotRobotProps> = ({
  scale = 1.0,
  mood = "waving",
  style,
}) => {
  const frame = useCurrentFrame();

  // Floating hover animation
  const floatY = Math.sin(frame * 0.08) * 8;
  const floatTilt = Math.sin(frame * 0.06) * 3;

  // Waving arm animation
  const waveAngle = Math.sin(frame * 0.18) * 22;

  // Eye blink animation (blinks every ~90 frames)
  const blinkCycle = frame % 90;
  const isBlinking = blinkCycle > 84 && blinkCycle < 88;

  // Chest pulse
  const chestGlow = Math.sin(frame * 0.12) * 0.3 + 0.7;

  return (
    <div
      style={{
        width: 140 * scale,
        height: 180 * scale,
        transform: `translateY(${floatY}px) rotate(${floatTilt}deg)`,
        transformOrigin: "bottom center",
        pointerEvents: "none",
        zIndex: 50,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 140 180"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <linearGradient id="robotBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
          <linearGradient id="robotHeadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
          <filter id="robotNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Antenna */}
        <line x1="70" y1="28" x2="70" y2="12" stroke="#14b8a6" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="70" cy="9" r="6" fill="#facc15" filter="url(#robotNeonGlow)" />

        {/* 2. Head (Rounded Box) */}
        <rect
          x="32"
          y="28"
          width="76"
          height="52"
          rx="18"
          fill="url(#robotHeadGrad)"
          stroke="#0f766e"
          strokeWidth="3.5"
          filter="drop-shadow(0 6px 12px rgba(13, 148, 136, 0.4))"
        />

        {/* Face Screen Mask */}
        <rect x="38" y="34" width="64" height="40" rx="12" fill="#042f2e" />

        {/* Glowing Eyes */}
        {isBlinking ? (
          <line x1="48" y1="52" x2="62" y2="52" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" />
        ) : (
          <circle cx="55" cy="50" r="7.5" fill="#f0fdfa" filter="url(#robotNeonGlow)" />
        )}

        {isBlinking ? (
          <line x1="78" y1="52" x2="92" y2="52" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" />
        ) : (
          <circle cx="85" cy="50" r="7.5" fill="#f0fdfa" filter="url(#robotNeonGlow)" />
        )}

        {/* Smiling Mouth */}
        <path d="M 62 62 Q 70 69 78 62" fill="none" stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round" />

        {/* 3. Neck */}
        <rect x="64" y="80" width="12" height="8" rx="2" fill="#0f766e" />

        {/* 4. Torso Body */}
        <rect
          x="38"
          y="88"
          width="64"
          height="52"
          rx="16"
          fill="url(#robotBodyGrad)"
          stroke="#0f766e"
          strokeWidth="3.5"
        />

        {/* Chest Display: Network Graph / AI Nodes */}
        <rect x="46" y="96" width="48" height="36" rx="8" fill="#022c22" opacity="0.9" />
        <g opacity={chestGlow}>
          <line x1="56" y1="120" x2="70" y2="108" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="70" y1="108" x2="84" y2="120" stroke="#a855f7" strokeWidth="2.5" />
          <circle cx="56" cy="120" r="4.5" fill="#38bdf8" />
          <circle cx="70" cy="108" r="4.5" fill="#facc15" />
          <circle cx="84" cy="120" r="4.5" fill="#a855f7" />
        </g>

        {/* 5. Left Arm (Waving) */}
        <g transform={`translate(28, 96) rotate(${-45 + waveAngle})`}>
          <path d="M 0,0 Q -16,-18 -12,-32" fill="none" stroke="#14b8a6" strokeWidth="8" strokeLinecap="round" />
          <circle cx="-12" cy="-34" r="8" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2.5" />
        </g>

        {/* 6. Right Arm (Resting/Gesturing) */}
        <g transform="translate(108, 98) rotate(25)">
          <path d="M 0,0 Q 14,14 10,26" fill="none" stroke="#14b8a6" strokeWidth="8" strokeLinecap="round" />
          <circle cx="10" cy="28" r="8" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2.5" />
        </g>

        {/* 7. Legs / Base Thruster */}
        <g transform="translate(50, 140)">
          {/* Left Foot */}
          <path d="M 8,0 L 4,20 L -6,22" fill="none" stroke="#0f766e" strokeWidth="7" strokeLinecap="round" />
          {/* Right Foot */}
          <path d="M 32,0 L 36,20 L 46,22" fill="none" stroke="#0f766e" strokeWidth="7" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};
