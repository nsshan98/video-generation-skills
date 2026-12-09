import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface AppScreenConfig {
  screen: "pos" | "stock" | "report";
  appName?: string;
  accentColor?: string;
  width?: number;
  top?: number;
  items?: Array<{ name: string; price: number; qty?: number }>;
  tapSchedule?: Array<{ frame: number; target: string }>;
  total?: { from: number; to: number; currency?: string; startFrame?: number; durationFrames?: number };
  stockBars?: Array<{ name: string; from: number; to: number; unit?: string; lowThreshold?: number }>;
  alert?: { text: string; frame?: number };
  metrics?: Array<{ label: string; to: number }>;
  sampleLabel?: string;
}

export const AppScreenMock: React.FC<{ config?: AppScreenConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!config) return null;

  const accent = config.accentColor || "#22C55E";
  const w = config.width || 640;
  const top = config.top ?? 360;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const scale = interpolate(enter, [0, 1], [0.92, 1]);

  const totalCfg = config.total;
  const totalVal = totalCfg
    ? Math.round(
      interpolate(
        frame,
        [totalCfg.startFrame ?? 15, (totalCfg.startFrame ?? 15) + (totalCfg.durationFrames ?? 40)],
        [totalCfg.from, totalCfg.to],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    )
    : 0;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        width: w,
        transform: `translateX(-50%) scale(${scale})`,
        backgroundColor: "#0F172A",
        borderRadius: 42,
        border: "8px solid #334155",
        boxShadow: "0 28px 60px rgba(0,0,0,0.65)",
        padding: 24,
        color: "#F8FAFC",
        fontFamily: "system-ui, -apple-system, sans-serif",
        zIndex: 25,
      }}
    >
      {/* Phone Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid #1E293B" }}>
        <span style={{ fontSize: 28, fontWeight: 900, color: accent }}>{config.appName || "App"}</span>
        {config.sampleLabel && (
          <span style={{ fontSize: 18, fontWeight: 700, padding: "4px 12px", borderRadius: 999, backgroundColor: "#1E293B", color: "#94A3B8" }}>
            {config.sampleLabel}
          </span>
        )}
      </div>

      {/* POS Screen */}
      {config.screen === "pos" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {(config.items || []).map((it, idx) => {
            const tap = (config.tapSchedule || []).find((t) => t.target === `item:${idx}`);
            const tapped = tap ? frame >= tap.frame : false;
            const pulse = tap && frame >= tap.frame && frame < tap.frame + 10 ? 1.04 : 1;
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px 20px",
                  borderRadius: 16,
                  backgroundColor: tapped ? `${accent}22` : "#1E293B",
                  border: `2px solid ${tapped ? accent : "#334155"}`,
                  transform: `scale(${pulse})`,
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                <span>{it.name}</span>
                <span style={{ color: accent, fontVariantNumeric: "tabular-nums" }}>
                  {totalCfg?.currency || "৳"}{it.price}
                </span>
              </div>
            );
          })}
          {totalCfg && (
            <div style={{ marginTop: 10, padding: "18px 20px", borderRadius: 18, backgroundColor: "#020617", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 900 }}>
              <span>মোট</span>
              <span style={{ color: accent, fontVariantNumeric: "tabular-nums" }}>
                {totalCfg.currency || "৳"}{totalVal}
              </span>
            </div>
          )}
          <div style={{ marginTop: 6, padding: "18px", borderRadius: 18, backgroundColor: accent, color: "#020617", textAlign: "center", fontSize: 26, fontWeight: 900 }}>
            পেমেন্ট নিন
          </div>
        </div>
      )}

      {/* Stock Screen */}
      {config.screen === "stock" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {(config.stockBars || []).map((sb, idx) => {
            const cur = Math.round(interpolate(frame, [10, 55], [sb.from, sb.to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
            const isLow = cur <= (sb.lowThreshold ?? 20);
            return (
              <div key={idx} style={{ padding: 18, borderRadius: 16, backgroundColor: "#1E293B" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 700, marginBottom: 10 }}>
                  <span>{sb.name}</span>
                  <span style={{ color: isLow ? "#EF4444" : accent, fontVariantNumeric: "tabular-nums" }}>
                    {cur} {sb.unit || ""}
                  </span>
                </div>
                <div style={{ height: 18, borderRadius: 9, backgroundColor: "#0F172A", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, cur)}%`, height: "100%", backgroundColor: isLow ? "#EF4444" : accent }} />
                </div>
              </div>
            );
          })}
          {config.alert && frame >= (config.alert.frame ?? 45) && (
            <div style={{ padding: "16px 20px", borderRadius: 16, backgroundColor: "#7F1D1D", border: "2px solid #EF4444", color: "#FECACA", textAlign: "center", fontSize: 26, fontWeight: 900 }}>
              🔔 {config.alert.text}
            </div>
          )}
        </div>
      )}

      {/* Report Screen */}
      {config.screen === "report" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {(config.metrics || []).map((m, idx) => {
            const val = Math.round(interpolate(frame, [10 + idx * 8, 50 + idx * 8], [0, m.to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
            return (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderRadius: 18, backgroundColor: "#1E293B", borderLeft: `6px solid ${accent}` }}>
                <span style={{ fontSize: 26, fontWeight: 700 }}>{m.label}</span>
                <span style={{ fontSize: 32, fontWeight: 900, color: accent, fontVariantNumeric: "tabular-nums" }}>৳{val}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

