import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";

export type DeviceType = "phone" | "browser" | "pos_terminal";

export interface DeviceMockupConfig {
  device?: DeviceType;
  width?: number;
  height?: number;
  url?: string;
  imageSrc?: string;
  islandNotification?: string;
}

const resolveImageSrc = (src: string) =>
  src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")
    ? src
    : staticFile(src);

interface DeviceMockupProps {
  config?: DeviceMockupConfig;
  children?: React.ReactNode;
}

export const DeviceMockup: React.FC<DeviceMockupProps> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const device = config?.device || "browser";

  if (device === "phone") {
    const width = config?.width || 360;
    const height = config?.height || 640;

    return (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: "44px",
          backgroundColor: "#090d16",
          border: "4px solid #334155",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), inset 0 0 12px rgba(255, 255, 255, 0.08)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: "50%",
            transform: "translateX(-50%)",
            width: config?.islandNotification ? 180 : 100,
            height: 28,
            backgroundColor: "#000000",
            borderRadius: 20,
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 10px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.6)",
            transition: "width 0.3s ease",
          }}
        >
          {config?.islandNotification ? (
            <span style={{ color: "#22c55e", fontSize: 11, fontWeight: 800, fontFamily: "system-ui" }}>
              {config.islandNotification}
            </span>
          ) : (
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#1e293b" }} />
          )}
        </div>

        {/* Screen Content */}
        <div style={{ flex: 1, paddingTop: 48, paddingBottom: 16, paddingLeft: 16, paddingRight: 16, overflow: "hidden" }}>
          {children}
        </div>
      </div>
    );
  }

  if (device === "pos_terminal") {
    const width = config?.width || 420;
    const height = config?.height || 560;

    return (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: "#1e293b",
          borderRadius: "28px",
          border: "4px solid #0f172a",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.8)",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          position: "relative",
        }}
      >
        {/* Paper roll slot on top */}
        <div
          style={{
            width: "80%",
            height: "8px",
            backgroundColor: "#0f172a",
            borderRadius: "4px",
            alignSelf: "center",
          }}
        />

        {/* Digital POS Screen */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#020617",
            borderRadius: "16px",
            border: "2px solid #334155",
            padding: "16px",
            overflow: "hidden",
          }}
        >
          {children}
        </div>

        {/* Keypad Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", padding: "0 8px" }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: "28px",
                backgroundColor: "#334155",
                borderRadius: "6px",
                boxShadow: "0 2px 0 #0f172a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                fontSize: 12,
                fontWeight: 700,
                fontFamily: "monospace",
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Browser Window
  const width = config?.width || 760;
  const height = config?.height || 480;

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: "20px",
        backgroundColor: "#0f172a",
        border: "2px solid #334155",
        boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Browser Chrome Header */}
      <div
        style={{
          backgroundColor: "#1e293b",
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          borderBottom: "1px solid #334155",
        }}
      >
        <div style={{ display: "flex", gap: "6px" }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#ef4444" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#f59e0b" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#22c55e" }} />
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: "#0f172a",
            borderRadius: "8px",
            padding: "4px 14px",
            fontSize: 12,
            fontFamily: "monospace",
            color: "#94a3b8",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span style={{ color: "#22c55e" }}>🔒</span>
          <span>{config?.url || "https://app.bikroyplus.com/dashboard"}</span>
        </div>
      </div>

      {/* Screen Body */}
      <div style={{ flex: 1, padding: config?.imageSrc ? 0 : "20px", overflow: "hidden" }}>
        {config?.imageSrc ? (
          <Img
            src={resolveImageSrc(config.imageSrc)}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
};
