import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface TornPaperQuoteConfig {
  quote: string;
  speakerName?: string;
  speakerRole?: string;
  speakerAvatar?: string;
  highlightWords?: string[];
  top?: number;
  bottom?: number;
  rotation?: number;
  variant?: "parchment" | "dark_kraft" | "clean_white";
  delayFrames?: number;
  durationFrames?: number;
}

export interface TornPaperQuoteBannerProps {
  config: TornPaperQuoteConfig;
  frame?: number;
}

export const TornPaperQuoteBanner: React.FC<TornPaperQuoteBannerProps> = ({
  config,
  frame: propFrame,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;

  const animFrame = propFrame !== undefined ? propFrame : currentFrame;
  const delay = config.delayFrames ?? 0;
  const duration = config.durationFrames ?? 150;

  if (animFrame < delay || animFrame >= delay + duration) {
    return null;
  }

  const localFrame = animFrame - delay;

  // Spring entrance
  const popScale = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.8 },
  });

  // Exit fade out over last 8 frames
  const exitFrames = 8;
  const exitStart = duration - exitFrames;
  const exitOpacity =
    localFrame >= exitStart
      ? Math.max(0, 1 - (localFrame - exitStart) / exitFrames)
      : 1;

  const rotation = config.rotation ?? -1.2;
  const variant = config.variant ?? "parchment";

  const isDark = variant === "dark_kraft";
  const bgColor = isDark ? "#1e293b" : variant === "clean_white" ? "#ffffff" : "#fbf8ef";
  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const subTextColor = isDark ? "#94a3b8" : "#475569";
  const quoteMarkColor = isDark ? "#facc15" : "#b45309";
  const highlightColor = isDark ? "#facc15" : "#dc2626";

  // Jagged Torn Paper Clip-Path (top and bottom torn edges)
  const tornPolygon =
    "polygon(0% 4%, 2.5% 0.5%, 6% 3.5%, 11% 1%, 17% 3.8%, 23% 0.8%, 30% 3.2%, 37% 0.5%, 45% 3.5%, 53% 1.2%, 61% 3.8%, 69% 0.8%, 77% 3.2%, 84% 0.5%, 91% 3.5%, 96% 1%, 100% 4%, 99.2% 25%, 100% 50%, 99% 75%, 100% 96%, 97% 99.5%, 92% 97%, 85% 99.8%, 78% 96.5%, 70% 99.5%, 62% 97%, 54% 99.8%, 46% 96.5%, 38% 99.5%, 30% 97%, 22% 99.8%, 14% 96.5%, 7% 99.5%, 2% 97%, 0% 96%, 0.8% 75%, 0% 50%, 1% 25%)";

  const renderQuoteText = () => {
    const quote = config.quote;
    const highlightWords = config.highlightWords || [];
    if (!highlightWords.length) return quote;

    const regex = new RegExp(`(${highlightWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    const parts = quote.split(regex);

    return parts.map((part, idx) => {
      const isMatch = highlightWords.some(
        (hw) => hw.toLowerCase() === part.toLowerCase()
      );
      if (isMatch) {
        return (
          <span
            key={idx}
            style={{
              color: highlightColor,
              fontWeight: 900,
              textDecoration: "underline",
              textDecorationColor: isDark ? "rgba(250, 204, 21, 0.4)" : "rgba(220, 38, 38, 0.35)",
              textUnderlineOffset: 6,
            }}
          >
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  // Render stylized avatar based on character key or fallback
  const renderAvatarContent = () => {
    const avatar = (config.speakerAvatar || config.speakerName || "").toLowerCase();
    
    if (avatar.includes("mitali") || avatar.includes("মিতালি") || avatar.includes("wife") || avatar.includes("স্ত্রী")) {
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          {/* Hair Bun */}
          <circle cx="50" cy="38" r="28" fill="#18181b" />
          <circle cx="50" cy="18" r="14" fill="#18181b" />
          {/* Saree drape around neck */}
          <path d="M 15 90 C 25 65, 75 65, 85 90 Z" fill="#b91c1c" />
          <path d="M 25 75 C 45 70, 70 78, 80 90 Z" fill="#991b1b" stroke="#facc15" strokeWidth="2.5" />
          {/* Face */}
          <circle cx="50" cy="46" r="22" fill="#fed7aa" />
          {/* Red Bindi */}
          <circle cx="50" cy="38" r="3.5" fill="#dc2626" />
          {/* Eyes & Smile */}
          <circle cx="42" cy="46" r="2.5" fill="#18181b" />
          <circle cx="58" cy="46" r="2.5" fill="#18181b" />
          <path d="M 44 54 Q 50 58 56 54" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    }

    if (avatar.includes("tapas") || avatar.includes("তাপস") || avatar.includes("husband") || avatar.includes("ফার্স্ট")) {
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          {/* Hair */}
          <path d="M 28 36 C 28 20, 72 20, 72 36 Z" fill="#27272a" />
          {/* Cyan vest / undershirt */}
          <path d="M 20 90 L 28 68 L 72 68 L 80 90 Z" fill="#0284c7" />
          {/* Face */}
          <circle cx="50" cy="46" r="22" fill="#fed7aa" />
          {/* Glasses */}
          <rect x="34" y="42" width="13" height="9" rx="2" fill="none" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="53" y="42" width="13" height="9" rx="2" fill="none" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="47" y1="46" x2="53" y2="46" stroke="#0f172a" strokeWidth="2.5" />
          {/* Modest smile / gentle expression */}
          <path d="M 45 57 Q 50 60 55 57" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    }

    // Default book author / wisdom speaker
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? "#334155" : "#e2e8f0",
          fontSize: 32,
        }}
      >
        📖
      </div>
    );
  };

  const bottomPos = config.bottom ?? (isLandscape ? 60 : 180);
  const topPos = config.top;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: topPos !== undefined ? topPos : undefined,
        bottom: topPos === undefined ? bottomPos : undefined,
        transform: `translateX(-50%) rotate(${rotation}deg) scale(${popScale})`,
        opacity: exitOpacity,
        zIndex: 55,
        width: "92%",
        maxWidth: isLandscape ? 940 : 860,
        pointerEvents: "none",
      }}
    >
      {/* Tape decoration at top-left edge */}
      <div
        style={{
          position: "absolute",
          top: -14,
          left: 45,
          width: 80,
          height: 28,
          backgroundColor: "rgba(254, 240, 138, 0.7)",
          border: "1px dashed rgba(202, 138, 4, 0.4)",
          transform: "rotate(-4deg)",
          zIndex: 10,
          backdropFilter: "blur(2px)",
          boxShadow: "0 2px 5px rgba(0,0,0,0.15)",
        }}
      />

      {/* Main Torn Paper Sheet */}
      <div
        style={{
          backgroundColor: bgColor,
          clipPath: tornPolygon,
          padding: isLandscape ? "24px 36px" : "30px 36px",
          boxShadow:
            "0 24px 50px rgba(0, 0, 0, 0.55), 0 4px 15px rgba(0, 0, 0, 0.25)",
          display: "flex",
          alignItems: "center",
          gap: 24,
          border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.06)",
        }}
      >
        {/* Left: Speaker Avatar Badge */}
        {config.speakerName && (
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              minWidth: 100,
            }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                border: "3px solid #d97706",
                boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
                overflow: "hidden",
                backgroundColor: isDark ? "#0f172a" : "#fff",
              }}
            >
              {renderAvatarContent()}
            </div>

            {/* Speaker Name Pill */}
            <div
              style={{
                backgroundColor: isDark ? "#3b82f6" : "#b91c1c",
                color: "#ffffff",
                fontFamily: "'Hind Siliguri', sans-serif",
                fontSize: 16,
                fontWeight: 800,
                padding: "3px 12px",
                borderRadius: 999,
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                letterSpacing: 0.5,
                whiteSpace: "nowrap",
              }}
            >
              {config.speakerName}
            </div>

            {config.speakerRole && (
              <div
                style={{
                  color: subTextColor,
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "'Hind Siliguri', sans-serif",
                  marginTop: -4,
                }}
              >
                {config.speakerRole}
              </div>
            )}
          </div>
        )}

        {/* Right: The Dramatic Quote */}
        <div
          style={{
            flex: 1,
            position: "relative",
            paddingLeft: 12,
            borderLeft: `3px solid ${isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)"}`,
          }}
        >
          {/* Decorative Quote Mark */}
          <div
            style={{
              position: "absolute",
              top: -24,
              left: 10,
              fontSize: 64,
              fontFamily: "Georgia, serif",
              fontWeight: 900,
              color: quoteMarkColor,
              opacity: 0.28,
              lineHeight: 1,
              userSelect: "none",
            }}
          >
            “
          </div>

          <div
            style={{
              fontFamily: "'Hind Siliguri', sans-serif",
              fontSize: isLandscape ? 30 : 34,
              fontWeight: 800,
              lineHeight: 1.4,
              color: textColor,
              textShadow: isDark ? "0 2px 4px rgba(0,0,0,0.6)" : "none",
              position: "relative",
              zIndex: 2,
            }}
          >
            “{renderQuoteText()}”
          </div>
        </div>
      </div>
    </div>
  );
};
