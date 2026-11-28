import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface WebBrowserDemoConfig {
  /** Public URL shown in the address bar (e.g. "https://purefitness.app/dashboard") */
  url: string;
  /** Optional step pill above/next to headline (e.g. "01 • MEMBER SIGN IN") */
  stepTag?: string;
  /** Primary captured screenshot inside browser viewport */
  imageSrc: string;
  /** Optional second screenshot to scroll down to or morph into (e.g. home_top -> home_plans, or empty -> filled) */
  secondImageSrc?: string;
  /** Mode for transitioning to secondImageSrc: "scroll" slides vertically, "swap" crossfades after swapFrame */
  secondMode?: "scroll" | "swap";
  swapFrame?: number;
  /** Live URL bar typing hero intro (New Tab or Blank Canvas -> type URL -> morph/expand into website) */
  urlTyping?: {
    startFrame?: number;
    charsPerFrame?: number;
    loadFrame?: number;
    revealFrame?: number;
    heroBlankEntry?: boolean;
  };
  /** Live simulated text typing overlay inside browser viewport (e.g. phone number or OTP digits) */
  typedInput?: {
    mode: "text" | "otp6";
    text: string;
    startFrame: number;
    charsPerFrame?: number;
    /** Percentage coordinates relative to the inner viewport container */
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct?: number;
    gapPct?: number;
    fontSize?: number;
    dark?: boolean;
  };
  /** Floating interactive glass callout pill */
  floatingChip?: {
    label: string;
    value: string;
    delayFrames?: number;
    side?: "left" | "right";
    top?: number;
  };
  /** Expanding green touch/click ripple in composition pixel space */
  tapRipple?: {
    x: number;
    y: number;
    triggerFrame: number;
  };
  accentColor?: string;
  /** Optional brand icon shown in New Tab / loading state */
  brandIconSrc?: string;
}

export const WebBrowserDemoScene: React.FC<{ config: WebBrowserDemoConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const accent = config.accentColor ?? "#25D366";

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 125 },
  });

  // URL typing mode
  const hasUrlTyping = Boolean(config.urlTyping);
  const isHeroBlank = Boolean(config.urlTyping?.heroBlankEntry);
  const urlStart = config.urlTyping?.startFrame ?? 6;
  const urlCps = config.urlTyping?.charsPerFrame ?? 0.95;
  const urlChars = hasUrlTyping
    ? Math.min(config.url.length, Math.max(0, Math.floor((frame - urlStart) * urlCps)))
    : config.url.length;
  const shownUrl = config.url.slice(0, urlChars);
  const showUrlCaret = hasUrlTyping && urlChars < config.url.length + 8 && Math.floor(frame / 7) % 2 === 0;

  const loadFrame = config.urlTyping?.loadFrame ?? 36;
  const revealFrame = config.urlTyping?.revealFrame ?? 54;
  const morphSpring = isHeroBlank
    ? spring({ frame: Math.max(0, frame - loadFrame), fps, config: { damping: 16, stiffness: 108 } })
    : 1;
  const loadProg = hasUrlTyping
    ? interpolate(frame, [loadFrame, revealFrame], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;
  const siteOpacity = hasUrlTyping
    ? isHeroBlank
      ? interpolate(morphSpring, [0.32, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [revealFrame - 6, revealFrame + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  // Second image transition (scroll or swap)
  const swapF = config.swapFrame ?? 46;
  const isScrollMode = config.secondMode === "scroll" && Boolean(config.secondImageSrc);
  const scrollProgress = isScrollMode
    ? interpolate(frame, [Math.max(12, swapF - 18), Math.min(115, swapF + 38)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const swapOpacity =
    config.secondMode === "swap" && config.secondImageSrc
      ? interpolate(frame, [swapF - 3, swapF + 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Responsive Browser Shell Geometry matching exact capture aspect ratios (1440x900 = 1.60, 430x932 = 0.461)
  const targetWidth = isLandscape ? 1380 : 644;
  const targetChromeHeight = isLandscape ? 54 : 84;
  const targetHeight = isLandscape ? 916 : 1480;
  const targetTop = isLandscape ? 138 : 302;

  const heroPillWidth = isLandscape ? 900 : 620;
  const heroPillHeight = 84;
  const heroPillTop = Math.round(height / 2 - heroPillHeight / 2);

  const shellWidth = isHeroBlank ? interpolate(morphSpring, [0, 1], [heroPillWidth, targetWidth]) : targetWidth;
  const shellHeight = isHeroBlank ? interpolate(morphSpring, [0, 1], [heroPillHeight, targetHeight]) : targetHeight;
  const shellTop = isHeroBlank ? interpolate(morphSpring, [0, 1], [heroPillTop, targetTop]) : targetTop;
  const chromeHeight = isHeroBlank ? interpolate(morphSpring, [0, 1], [heroPillHeight, targetChromeHeight]) : targetChromeHeight;
  const shellRadius = isHeroBlank
    ? interpolate(morphSpring, [0, 1], [44, isLandscape ? 22 : 52])
    : isLandscape
    ? 22
    : 52;

  // Diagonal glass reflection sweep
  const sheenX = interpolate(frame, [10, 56], [-480, shellWidth + 320], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: "'Hind Siliguri', 'Inter', sans-serif",
      }}
    >
      {/* Optional Step Pill at Top (fades in smoothly after blank URL bar opens on heroBlankEntry) */}
      {config.stepTag && (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 28 : 82,
            left: "50%",
            transform: `translateX(-50%) scale(${enter})`,
            opacity: enter * (isHeroBlank ? interpolate(morphSpring, [0.45, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1),
            backgroundColor: "rgba(37, 211, 102, 0.14)",
            border: `1.5px solid ${accent}88`,
            color: accent,
            padding: "5px 20px",
            borderRadius: 999,
            fontSize: isLandscape ? 17 : 20,
            fontWeight: 900,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            zIndex: 50,
          }}
        >
          {config.stepTag}
        </div>
      )}

      {/* Sleek Glass Browser Shell (morphs cleanly from centered URL pill when heroBlankEntry is true) */}
      <div
        style={{
          position: "absolute",
          top: shellTop,
          left: "50%",
          width: shellWidth,
          height: shellHeight,
          transform: `translateX(-50%) translateY(${isHeroBlank ? 0 : interpolate(enter, [0, 1], [48, 0])}px) scale(${interpolate(
            enter,
            [0, 1],
            [0.92, 1]
          )})`,
          opacity: enter,
          borderRadius: shellRadius,
          backgroundColor: "#0B130E",
          border: `2.5px solid ${isHeroBlank && morphSpring < 0.3 ? `${accent}88` : "rgba(255,255,255,0.18)"}`,
          boxShadow:
            isHeroBlank && morphSpring < 0.4
              ? `0 24px 70px rgba(0,0,0,0.85), 0 0 42px ${accent}44`
              : `0 32px 90px rgba(0,0,0,0.82), 0 0 48px ${accent}24`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          zIndex: 20,
        }}
      >
        {/* Browser Chrome Header + Live Address Bar */}
        <div
          style={{
            height: chromeHeight,
            backgroundColor: isHeroBlank ? `rgba(17, 26, 20, ${interpolate(morphSpring, [0, 1], [0.95, 1])})` : "#111A14",
            borderBottom: `1px solid rgba(255,255,255,${isHeroBlank ? interpolate(morphSpring, [0, 1], [0, 0.1]) : 0.1})`,
            padding: isHeroBlank
              ? `${isLandscape ? 0 : Math.round(morphSpring * 24)}px ${Math.round(
                  interpolate(morphSpring, [0, 1], [14, isLandscape ? 20 : 26])
                )}px ${isLandscape ? 0 : Math.round(morphSpring * 10)}px`
              : isLandscape
              ? "0 20px"
              : "24px 26px 10px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: isHeroBlank ? interpolate(morphSpring, [0, 1], [0, 16]) : 16,
            position: "relative",
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          {isLandscape && (
            <div
              style={{
                display: "flex",
                gap: 9,
                alignItems: "center",
                flexShrink: 0,
                width: isHeroBlank ? interpolate(morphSpring, [0, 1], [0, 62]) : 62,
                opacity: isHeroBlank ? morphSpring : 1,
                overflow: "hidden",
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#EF4444", flexShrink: 0 }} />
              <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#F59E0B", flexShrink: 0 }} />
              <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#22C55E", flexShrink: 0 }} />
            </div>
          )}

          {/* Address Bar showing https://purefitness.app... */}
          <div
            style={{
              flex: 1,
              maxWidth: isHeroBlank ? interpolate(morphSpring, [0, 1], [heroPillWidth - 28, isLandscape ? 780 : 600]) : isLandscape ? 780 : "100%",
              height: isHeroBlank
                ? interpolate(morphSpring, [0, 1], [60, isLandscape ? 38 : 48])
                : isLandscape
                ? 38
                : 48,
              borderRadius: 999,
              backgroundColor: "rgba(5, 10, 7, 0.9)",
              border: `1.5px solid ${hasUrlTyping && urlChars < config.url.length ? accent : "rgba(255,255,255,0.16)"}`,
              boxShadow: hasUrlTyping && urlChars < config.url.length ? `0 0 20px ${accent}44` : "none",
              padding: "0 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: isHeroBlank && morphSpring < 0.5 ? "space-between" : isLandscape ? "center" : "flex-start",
              gap: 10,
              color: "#F8FAFC",
              fontSize: isHeroBlank
                ? interpolate(morphSpring, [0, 1], [isLandscape ? 25 : 23, isLandscape ? 18 : 20])
                : isLandscape
                ? 18
                : 20,
              fontWeight: 600,
              fontFamily: "'Inter', monospace",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: accent, fontSize: isHeroBlank ? interpolate(morphSpring, [0, 1], [22, 16]) : isLandscape ? 16 : 18 }}>🔒</span>
              <span style={{ color: shownUrl ? "#F8FAFC" : "#64748B" }}>
                {shownUrl || "Search or enter URL..."}
              </span>
              {showUrlCaret && (
                <span style={{ display: "inline-block", width: 3, height: isHeroBlank ? 26 : 22, backgroundColor: accent }} />
              )}
            </div>

            {isHeroBlank && morphSpring < 0.7 && (
              <div
                style={{
                  backgroundColor: urlChars >= config.url.length ? accent : "rgba(255,255,255,0.1)",
                  color: urlChars >= config.url.length ? "#050A07" : "#94A3B8",
                  borderRadius: 999,
                  padding: "4px 14px",
                  fontSize: 16,
                  fontWeight: 900,
                  opacity: 1 - morphSpring,
                  flexShrink: 0,
                }}
              >
                ↵
              </div>
            )}
          </div>

          {isLandscape && (
            <div
              style={{
                width: isHeroBlank ? interpolate(morphSpring, [0, 1], [0, 72]) : 72,
                opacity: isHeroBlank ? morphSpring : 1,
                overflow: "hidden",
                display: "flex",
                justifyContent: "flex-end",
                color: "#94A3B8",
                fontSize: 14,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              100%
            </div>
          )}

          {/* Browser Loading Progress Bar */}
          {hasUrlTyping && loadProg > 0 && loadProg < 1 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                height: 3.5,
                width: `${loadProg * 100}%`,
                background: `linear-gradient(90deg, ${accent}, #A3E635)`,
                boxShadow: `0 0 14px ${accent}`,
              }}
            />
          )}
        </div>

        {/* Inner Browser Viewport */}
        <div
          style={{
            position: "relative",
            flex: 1,
            width: "100%",
            overflow: "hidden",
            backgroundColor: "#061009",
          }}
        >
          {/* New Tab / Connecting Splash before site reveal (non-blank hero mode only) */}
          {!isHeroBlank && hasUrlTyping && siteOpacity < 1 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "radial-gradient(circle at 50% 45%, rgba(37,211,102,0.16) 0%, #050A07 72%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
                opacity: 1 - siteOpacity,
                zIndex: 4,
              }}
            >
              {config.brandIconSrc && (
                <Img
                  src={staticFile(config.brandIconSrc)}
                  style={{ width: 96, height: 96, borderRadius: 24, boxShadow: `0 0 36px ${accent}55` }}
                />
              )}
              <div style={{ color: "#E2E8F0", fontSize: isLandscape ? 28 : 30, fontWeight: 800 }}>
                {frame >= loadFrame ? `Connecting to ${config.url}...` : "Enter web address"}
              </div>
            </div>
          )}

          {/* Primary + Secondary Captured Website Layers */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: siteOpacity,
              transform: isScrollMode ? `translateY(${-scrollProgress * 100}%)` : "none",
            }}
          >
            <Img
              src={staticFile(config.imageSrc)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center",
                display: "block",
              }}
            />
            {isScrollMode && config.secondImageSrc && (
              <Img
                src={staticFile(config.secondImageSrc)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "top center",
                  display: "block",
                }}
              />
            )}
          </div>

          {/* Swap Mode Secondary Screenshot */}
          {config.secondMode === "swap" && config.secondImageSrc && swapOpacity > 0 && (
            <Img
              src={staticFile(config.secondImageSrc)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center",
                opacity: swapOpacity,
                zIndex: 3,
              }}
            />
          )}

          {/* Interactive Live Typing Overlay inside Webpage Input (Phone / 6-Box OTP) */}
          {config.typedInput && swapOpacity < 0.85 && (() => {
            const ti = config.typedInput;
            const cps = ti.charsPerFrame ?? 0.45;
            const visibleCount = Math.min(
              ti.text.length,
              Math.max(0, Math.floor((frame - ti.startFrame) * cps))
            );
            const showCaret = frame >= ti.startFrame && Math.floor(frame / 7) % 2 === 0;

            if (ti.mode === "otp6") {
              return (
                <div
                  style={{
                    position: "absolute",
                    left: `${ti.leftPct}%`,
                    top: `${ti.topPct}%`,
                    width: `${ti.widthPct}%`,
                    height: `${ti.heightPct ?? 6}%`,
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: `${ti.gapPct ?? 2.5}%`,
                    zIndex: 8,
                    opacity: 1 - swapOpacity,
                  }}
                >
                  {Array.from({ length: 6 }).map((_, idx) => {
                    const ch = ti.text[idx] ?? "0";
                    const filled = idx < visibleCount;
                    const active = idx === visibleCount;
                    return (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: "#FFFFFF",
                          borderRadius: 10,
                          border: `2px solid ${active || filled ? accent : "#CBD5E1"}`,
                          boxShadow: active ? `0 0 14px ${accent}55` : "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: ti.fontSize ?? (isLandscape ? 26 : 28),
                          fontWeight: 800,
                          color: "#0F172A",
                        }}
                      >
                        {filled ? ch : active && showCaret ? "|" : ""}
                      </div>
                    );
                  })}
                </div>
              );
            }

            return (
              <div
                style={{
                  position: "absolute",
                  left: `${ti.leftPct}%`,
                  top: `${ti.topPct}%`,
                  width: `${ti.widthPct}%`,
                  height: `${ti.heightPct ?? 5.5}%`,
                  backgroundColor: ti.dark ? "#0A140E" : "#FFFFFF",
                  border: `2px solid ${accent}`,
                  borderRadius: 10,
                  padding: "0 16px",
                  display: "flex",
                  alignItems: "center",
                  fontSize: ti.fontSize ?? (isLandscape ? 22 : 26),
                  fontWeight: 700,
                  color: ti.dark ? "#FFFFFF" : "#0F172A",
                  boxShadow: `0 0 16px ${accent}33`,
                  zIndex: 8,
                  opacity: 1 - swapOpacity,
                }}
              >
                <span>{ti.text.slice(0, visibleCount)}</span>
                {showCaret && (
                  <span style={{ display: "inline-block", width: 2.5, height: "55%", backgroundColor: accent, marginLeft: 3 }} />
                )}
              </div>
            );
          })()}

          {/* Subtle Specular Glass Sheen */}
          <div
            style={{
              position: "absolute",
              top: -80,
              left: sheenX,
              width: 220,
              height: shellHeight + 200,
              background: "linear-gradient(105deg, transparent, rgba(255,255,255,0.12), transparent)",
              transform: "rotate(12deg)",
              pointerEvents: "none",
              zIndex: 9,
            }}
          />
        </div>
      </div>

      {/* Floating Glass Feature Pill */}
      {config.floatingChip && (() => {
        const fc = config.floatingChip;
        const spr = spring({
          frame: Math.max(0, frame - (fc.delayFrames ?? 18)),
          fps,
          config: { damping: 13, stiffness: 150 },
        });
        const isLeft = fc.side === "left";
        const defaultTop = isLandscape ? 880 : 1480;
        return (
          <div
            style={{
              position: "absolute",
              top: fc.top ?? defaultTop,
              ...(isLeft ? { left: isLandscape ? 70 : 48 } : { right: isLandscape ? 70 : 48 }),
              transform: `scale(${spr}) translateY(${(1 - spr) * 18}px)`,
              opacity: spr,
              backgroundColor: "rgba(8, 18, 12, 0.92)",
              border: `2px solid ${accent}`,
              borderRadius: 20,
              padding: "14px 24px",
              boxShadow: `0 18px 42px rgba(0,0,0,0.75), 0 0 28px ${accent}44`,
              backdropFilter: "blur(12px)",
              zIndex: 45,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 800, color: accent, letterSpacing: "0.07em", textTransform: "uppercase" }}>
              {fc.label}
            </span>
            <span style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>{fc.value}</span>
          </div>
        );
      })()}

      {/* Expanding Click Ripple */}
      {config.tapRipple && (() => {
        const tf = config.tapRipple.triggerFrame;
        if (frame < tf || frame > tf + 28) return null;
        const p = interpolate(frame, [tf, tf + 28], [0, 1], { extrapolateRight: "clamp" });
        const size = interpolate(p, [0, 1], [24, 175]);
        const op = interpolate(p, [0, 0.25, 1], [0.95, 0.8, 0]);
        return (
          <div
            style={{
              position: "absolute",
              left: config.tapRipple.x,
              top: config.tapRipple.y,
              width: size,
              height: size,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              border: `4.5px solid ${accent}`,
              backgroundColor: `${accent}33`,
              opacity: op,
              boxShadow: `0 0 28px ${accent}`,
              zIndex: 55,
            }}
          />
        );
      })()}
    </div>
  );
};
