import React from "react";
import { Img, staticFile } from "remotion";
import { ScenePropConfig } from "./sceneTypes";

export interface ActionPropsRendererProps {
  prop?: ScenePropConfig;
  frame?: number;
  isLandscape?: boolean;
}

export const ActionPropsRenderer: React.FC<ActionPropsRendererProps> = ({
  prop,
  frame = 0,
  isLandscape = false,
}) => {
  if (!prop) return null;

  switch (prop.type) {
    // =========================================================================
    // 1. TV & FIRESTICK PLUG-IN HARDWARE HACK ACTION (ACTION CUTAWAY)
    // =========================================================================
    case "tv_firestick_setup": {
      const plugProgress = Math.min(1, Math.max(0, (frame - 15) / 25));
      const handX = 640 - plugProgress * 110;
      const sparkOpacity = frame > 35 && frame < 65 ? (Math.sin(frame * 0.9) > 0 ? 1 : 0) : 0;
      const pulseGlow = Math.sin(frame * 0.1) * 8 + 20;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 80 : 320,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 880 : 960,
            height: 980,
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {/* Action Badge */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <span
              style={{
                backgroundColor: "#f97316",
                color: "#000000",
                fontFamily: "system-ui, sans-serif",
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: "0.15em",
                padding: "6px 22px",
                borderRadius: 20,
                boxShadow: "0 0 20px rgba(249, 115, 22, 0.6)",
              }}
            >
              ★ THE HARDWARE HACK SETUP ★
            </span>
          </div>

          {/* Back of TV / 3/4 Perspective Monitor */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 480,
              margin: "0 auto",
              backgroundColor: "#1e293b",
              borderRadius: 28,
              border: "6px solid #0f172a",
              boxShadow: `0 30px 70px rgba(0,0,0,0.85), 0 0 ${pulseGlow}px rgba(56, 189, 248, 0.45)`,
              overflow: "hidden",
            }}
          >
            {/* TV Ventilation Grids */}
            <div
              style={{
                position: "absolute",
                top: 24,
                left: 36,
                right: 36,
                height: 18,
                background: "repeating-linear-gradient(90deg, #0f172a 0px, #0f172a 8px, #334155 8px, #334155 12px)",
                borderRadius: 4,
              }}
            />

            {/* Back Plate Branding */}
            <div
              style={{
                position: "absolute",
                top: 70,
                left: 40,
                color: "#64748b",
                fontFamily: "system-ui, sans-serif",
                fontSize: 18,
                fontWeight: 900,
                letterSpacing: "0.2em",
              }}
            >
              TRAVELODGE HOTEL ROOM • 32" TV
            </div>

            {/* Status Panel on TV */}
            <div
              style={{
                position: "absolute",
                top: 130,
                left: 40,
                width: 480,
                backgroundColor: "#090d16",
                borderRadius: 14,
                border: "2px solid #334155",
                padding: "14px 18px",
              }}
            >
              <div style={{ color: "#22c55e", fontFamily: "monospace", fontSize: 16, fontWeight: 800 }}>
                ● CLOUD ENGINE: {plugProgress >= 1 ? "ONLINE (AWS EC2)" : "CONNECTING..."}
              </div>
              <div style={{ color: "#94a3b8", fontFamily: "monospace", fontSize: 13, marginTop: 4 }}>
                IP: 192.168.1.104 • USB TETHER ACTIVE
              </div>
            </div>

            {/* HDMI Port Inset Panel */}
            <div
              style={{
                position: "absolute",
                top: 230,
                right: 0,
                width: 110,
                height: 160,
                backgroundColor: "#090d16",
                borderTopLeftRadius: 20,
                borderBottomLeftRadius: 20,
                border: "4px solid #334155",
                borderRight: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
              }}
            >
              <span style={{ color: "#38bdf8", fontSize: 13, fontFamily: "monospace", fontWeight: 900 }}>HDMI-1</span>
              {/* HDMI Slot */}
              <div
                style={{
                  width: 60,
                  height: 30,
                  backgroundColor: "#020617",
                  borderRadius: 6,
                  border: "3px solid #e2e8f0",
                  boxShadow: "0 0 14px rgba(56, 189, 248, 0.7)",
                }}
              />
              <span style={{ color: "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>POWER 5V</span>
            </div>

            {/* Spark effect at HDMI port */}
            {sparkOpacity > 0 && (
              <div
                style={{
                  position: "absolute",
                  right: 90,
                  top: 270,
                  fontSize: 48,
                  zIndex: 45,
                  filter: "drop-shadow(0 0 15px #facc15)",
                }}
              >
                ⚡
              </div>
            )}

            {/* Amazon Fire TV Stick + Hand */}
            <div
              style={{
                position: "absolute",
                left: handX,
                top: 250,
                zIndex: 40,
              }}
            >
              <div
                style={{
                  width: 190,
                  height: 70,
                  backgroundColor: "#18181b",
                  borderRadius: 14,
                  border: "3px solid #3f3f46",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.9)",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 14,
                  gap: 12,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: -26,
                    top: 20,
                    width: 26,
                    height: 30,
                    backgroundColor: "#cbd5e1",
                    borderRadius: 3,
                    border: "2px solid #94a3b8",
                  }}
                />
                <div>
                  <div style={{ color: "#f97316", fontWeight: 900, fontSize: 19, fontFamily: "sans-serif" }}>
                    fire<span style={{ color: "#ffffff" }}>tv</span>
                  </div>
                  <div style={{ color: "#71717a", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em" }}>4K MAX</div>
                </div>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: plugProgress >= 1 ? "#22c55e" : "#ef4444",
                    boxShadow: `0 0 12px ${plugProgress >= 1 ? "#22c55e" : "#ef4444"}`,
                    marginLeft: "auto",
                    marginRight: 16,
                  }}
                />
              </div>

              {/* Cartoon Hand Gripping Stick */}
              <div style={{ position: "absolute", left: 80, top: -15 }}>
                <div
                  style={{
                    width: 36,
                    height: 56,
                    backgroundColor: "#f4c29e",
                    borderRadius: 18,
                    border: "3px solid #be794a",
                    position: "absolute",
                    top: 0,
                    left: 10,
                  }}
                />
                <div
                  style={{
                    width: 34,
                    height: 52,
                    backgroundColor: "#f4c29e",
                    borderRadius: 18,
                    border: "3px solid #be794a",
                    position: "absolute",
                    top: 10,
                    left: 40,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 55,
                    top: 28,
                    width: 90,
                    height: 65,
                    backgroundColor: "#1e293b",
                    borderRadius: 16,
                    border: "4px solid #0f172a",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Smartphone & Mini Wireless Keyboard Setup Below */}
          <div
            style={{
              marginTop: 40,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 28,
            }}
          >
            {/* Tethered Old Smartphone */}
            <div
              style={{
                width: 180,
                height: 220,
                backgroundColor: "#0f172a",
                borderRadius: 22,
                border: "4px solid #334155",
                boxShadow: "0 20px 45px rgba(0,0,0,0.7)",
                padding: 12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div style={{ width: 50, height: 5, backgroundColor: "#475569", borderRadius: 3, marginBottom: 10 }} />
              <div
                style={{
                  width: "100%",
                  height: 150,
                  backgroundColor: "#020617",
                  borderRadius: 12,
                  border: "2px solid #1e293b",
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 28 }}>📶</span>
                <span style={{ color: "#22c55e", fontSize: 13, fontWeight: 900, fontFamily: "monospace" }}>
                  4G TETHERED
                </span>
                <span style={{ color: "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>HOTSPOT ACTIVE</span>
              </div>
            </div>

            {/* Mini Wireless Keyboard */}
            <div
              style={{
                width: 480,
                height: 220,
                backgroundColor: "#1e293b",
                borderRadius: 22,
                border: "4px solid #0f172a",
                boxShadow: "0 20px 45px rgba(0,0,0,0.7)",
                padding: "16px 22px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "#38bdf8", fontSize: 14, fontWeight: 900, fontFamily: "monospace" }}>
                  BLUETOOTH MINI KEYBOARD
                </span>
                <span style={{ color: "#22c55e", fontSize: 13, fontWeight: 800, fontFamily: "monospace" }}>
                  ● CONNECTED
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6 }}>
                {Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 32,
                      backgroundColor: (frame + i) % 6 === 0 ? "#38bdf8" : "#334155",
                      borderRadius: 6,
                      boxShadow: "0 3px 0 #0f172a",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 2. LIVE HACKER TERMINAL & SUSPECT PROFILE (ACTION CUTAWAY)
    // =========================================================================
    case "hacker_terminal_live": {
      const lines = prop.terminalLines || [
        "scanning cyber-gang: LAPSUS$ CELL",
        "suspect identified: Arion Kurtaj (age: 18)",
        "status: High-functioning autism spectrum",
        "previous targets: Uber, Nvidia, Microsoft",
        "breach method: Social engineering + Slack token",
        "rockstar games GTA 6 breach: CONFIRMED",
      ];

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 80 : 360,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 860 : 940,
            backgroundColor: "rgba(10, 15, 29, 0.98)",
            borderRadius: 24,
            border: "4px solid #1e293b",
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.9), 0 0 45px rgba(34, 197, 94, 0.3)",
            zIndex: 35,
            overflow: "hidden",
            backdropFilter: "blur(14px)",
          }}
        >
          {/* Terminal Window Header */}
          <div
            style={{
              backgroundColor: "#0f172a",
              padding: "18px 26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "2px solid #1e293b",
            }}
          >
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#ef4444" }} />
              <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#f59e0b" }} />
              <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#22c55e" }} />
            </div>
            <span style={{ color: "#94a3b8", fontFamily: "monospace", fontSize: 17, fontWeight: 800 }}>
              {prop.terminalTitle || "investigation: suspect_profile_01.sh"}
            </span>
            <div
              style={{
                backgroundColor: "rgba(34, 197, 94, 0.2)",
                border: "1px solid #22c55e",
                padding: "4px 12px",
                borderRadius: 8,
                color: "#22c55e",
                fontFamily: "monospace",
                fontSize: 13,
                fontWeight: 900,
              }}
            >
              PROFILE MATCH
            </div>
          </div>

          {/* Terminal Content Lines */}
          <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: 14 }}>
            {lines.map((line, idx) => {
              const isGreen = line.includes("CONFIRMED") || line.includes("identified");
              const isYellow = line.includes("autism") || line.includes("targets");
              const isCyan = line.includes("LAPSUS$") || line.includes("scanning");
              return (
                <div
                  key={idx}
                  style={{
                    fontFamily: "monospace",
                    fontSize: isLandscape ? 18 : 21,
                    fontWeight: 700,
                    color: isGreen ? "#22c55e" : isYellow ? "#facc15" : isCyan ? "#38bdf8" : "#cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <span style={{ color: "#64748b" }}>$</span>
                  <span>{line}</span>
                </div>
              );
            })}

            {/* Blinking Cursor line */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
              <span style={{ color: "#22c55e", fontFamily: "monospace", fontSize: 22 }}>&gt;</span>
              <span style={{ color: "#f8fafc", fontFamily: "monospace", fontSize: 20, fontWeight: 900 }}>
                STATUS: UNDER INVESTIGATION BY CITY OF LONDON POLICE
              </span>
              {frame % 20 < 10 && (
                <div style={{ width: 14, height: 24, backgroundColor: "#22c55e", display: "inline-block" }} />
              )}
            </div>
          </div>

          {/* Suspect Info Card at bottom of terminal */}
          <div
            style={{
              backgroundColor: "#070b14",
              borderTop: "2px solid #1e293b",
              padding: "16px 28px",
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                backgroundColor: "#1e293b",
                border: "2px solid #38bdf8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
              }}
            >
              👤
            </div>
            <div>
              <div style={{ color: "#f8fafc", fontWeight: 900, fontSize: 17, fontFamily: "system-ui" }}>
                SUSPECT: ARION KURTAJ (18 YEARS OLD)
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13 }}>
                Affiliation: Lapsus$ Ransomware Collective • United Kingdom
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 3. SLACK INFILTRATION & RANSOM THREAT (ACTION CUTAWAY)
    // =========================================================================
    case "chat_app_threat": {
      const channel = prop.slackChannel || "#rockstar-games-announcements 🔒";
      const message =
        prop.slackMessage ||
        "I have downloaded 90 clips and GTA 6 source code. Contact me on Telegram within 24 hours, or the full source code drops publicly!";

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 80 : 380,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 860 : 940,
            backgroundColor: "#1a1d21",
            borderRadius: 24,
            border: "4px solid #35373b",
            boxShadow: "0 30px 85px rgba(0, 0, 0, 0.9), 0 0 45px rgba(239, 68, 68, 0.4)",
            zIndex: 35,
            overflow: "hidden",
          }}
        >
          {/* Slack Window Top Bar */}
          <div
            style={{
              backgroundColor: "#121016",
              padding: "20px 26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "2px solid #2c3136",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 40, borderRadius: 10, backgroundColor: "#f9a01b", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#000", fontSize: 20 }}>
                🏢
              </div>
              <div>
                <div style={{ color: "#ffffff", fontFamily: "system-ui, sans-serif", fontSize: 20, fontWeight: 900 }}>
                  Corporate Internal Slack
                </div>
                <div style={{ color: "#94a3b8", fontSize: 13 }}>#confidential-announcements • 2,450 members</div>
              </div>
            </div>
            {/* 24-Hour Timer */}
            <div
              style={{
                backgroundColor: "#dc2626",
                padding: "6px 16px",
                borderRadius: 12,
                color: "#ffffff",
                fontFamily: "monospace",
                fontSize: 17,
                fontWeight: 900,
                boxShadow: "0 0 16px rgba(220, 38, 38, 0.7)",
              }}
            >
              ⏳ 23:59:45
            </div>
          </div>

          {/* Slack Message Body */}
          <div style={{ padding: "28px 32px" }}>
            <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 14,
                  backgroundColor: "#4f46e5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                  boxShadow: "0 4px 14px rgba(0,0,0,0.5)",
                  flexShrink: 0,
                }}
              >
                🫖
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ color: "#f8fafc", fontSize: 22, fontWeight: 900, fontFamily: "system-ui" }}>
                    {prop.slackUser || "TeaPotUberHacker"}
                  </span>
                  <span
                    style={{
                      backgroundColor: "#ef4444",
                      color: "#ffffff",
                      fontSize: 12,
                      fontWeight: 900,
                      padding: "3px 10px",
                      borderRadius: 6,
                    }}
                  >
                    EXTERNAL BREACH
                  </span>
                  <span style={{ color: "#64748b", fontSize: 14 }}>Today at 6:14 AM</span>
                </div>

                <div
                  style={{
                    backgroundColor: "rgba(239, 68, 68, 0.14)",
                    borderLeft: "6px solid #ef4444",
                    padding: "20px 26px",
                    borderRadius: 12,
                    color: "#f1f5f9",
                    fontFamily: "'Hind Siliguri', system-ui, sans-serif",
                    fontSize: isLandscape ? 21 : 24,
                    fontWeight: 700,
                    lineHeight: 1.5,
                  }}
                >
                  {message}
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
                  <div
                    style={{
                      backgroundColor: "#2c3136",
                      border: "1px solid #4a5568",
                      borderRadius: 12,
                      padding: "8px 18px",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#e2e8f0",
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    🚨 <span>48</span>
                  </div>
                  <div
                    style={{
                      backgroundColor: "#2c3136",
                      border: "1px solid #4a5568",
                      borderRadius: 12,
                      padding: "8px 18px",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#e2e8f0",
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    😱 <span>32</span>
                  </div>
                  <div
                    style={{
                      backgroundColor: "#2c3136",
                      border: "1px solid #4a5568",
                      borderRadius: 12,
                      padding: "8px 18px",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#e2e8f0",
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    🔥 <span>29</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 4. POLICE RAID & CONFISCATED HARDWARE (TRAVELODGE HOTEL)
    // =========================================================================
    case "police_raid_hotel": {
      const isRed = frame % 16 < 8;

      return (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 22,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: isRed ? "rgba(239, 68, 68, 0.22)" : "rgba(59, 130, 246, 0.22)",
              transition: "background-color 0.1s ease",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: isLandscape ? 70 : 230,
              left: -50,
              right: -50,
              height: 56,
              backgroundColor: "#facc15",
              color: "#000000",
              transform: "rotate(-3deg)",
              boxShadow: "0 10px 35px rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              fontFamily: "system-ui, sans-serif",
              fontWeight: 900,
              fontSize: 19,
              letterSpacing: "0.15em",
              zIndex: 38,
            }}
          >
            <span>POLICE LINE DO NOT CROSS</span>
            <span>★</span>
            <span>CRIME SCENE EVIDENCE</span>
            <span>★</span>
            <span>POLICE LINE DO NOT CROSS</span>
          </div>

          <div
            style={{
              position: "absolute",
              top: isLandscape ? 120 : 360,
              left: 50,
              display: "flex",
              flexDirection: "column",
              gap: 20,
              zIndex: 36,
            }}
          >
            <div
              style={{
                width: 380,
                backgroundColor: "#78350f",
                borderRadius: 16,
                border: "4px solid #451a03",
                boxShadow: "0 18px 40px rgba(0,0,0,0.75)",
                padding: "18px 22px",
              }}
            >
              <div
                style={{
                  backgroundColor: "#ef4444",
                  color: "#ffffff",
                  fontFamily: "system-ui",
                  fontWeight: 900,
                  fontSize: 13,
                  padding: "4px 10px",
                  borderRadius: 6,
                  display: "inline-block",
                  marginBottom: 8,
                }}
              >
                EVIDENCE #01
              </div>
              <div style={{ color: "#fef3c7", fontFamily: "system-ui", fontWeight: 800, fontSize: 18 }}>
                ALL LAPTOPS & PC SEIZED
              </div>
              <div
                style={{
                  marginTop: 10,
                  backgroundColor: "#fee2e2",
                  color: "#b91c1c",
                  fontWeight: 900,
                  fontSize: 20,
                  textAlign: "center",
                  padding: "6px 0",
                  borderRadius: 6,
                  border: "2px dashed #b91c1c",
                  transform: "rotate(-4deg)",
                }}
              >
                CONFISCATED
              </div>
            </div>

            <div
              style={{
                width: 380,
                backgroundColor: "#1e293b",
                borderRadius: 16,
                border: "4px solid #334155",
                boxShadow: "0 18px 40px rgba(0,0,0,0.75)",
                padding: "18px 22px",
              }}
            >
              <div style={{ color: "#38bdf8", fontWeight: 900, fontSize: 14, fontFamily: "system-ui" }}>
                POLICE BAIL CONDITIONS
              </div>
              <div
                style={{
                  color: "#ffffff",
                  fontFamily: "'Hind Siliguri', sans-serif",
                  fontWeight: 800,
                  fontSize: 18,
                  marginTop: 6,
                }}
              >
                ট্রাভেলজ হোটেল গৃহবন্দী
              </div>
              <ul style={{ color: "#cbd5e1", fontSize: 14, marginTop: 6, paddingLeft: 18, lineHeight: 1.4 }}>
                <li>সকল ডিজিটাল ডিভাইস সিজ</li>
                <li>সার্বক্ষণিক পুলিশি নজরদারি</li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 5. COURTROOM GAVEL STRIKE & VERDICT
    // =========================================================================
    case "gavel_strike_court": {
      const strikeProgress = Math.min(1, Math.max(0, frame / 18));
      const gavelAngle = strikeProgress < 0.75 ? -35 + strikeProgress * 55 : 5;
      const showShockwave = frame >= 14 && frame <= 38;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 60 : 240,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 860 : 960,
            height: 750,
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "100%",
              backgroundColor: "#0f172a",
              border: "4px solid #dc2626",
              borderRadius: 22,
              padding: "20px 28px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.85)",
              textAlign: "center",
              marginBottom: 40,
            }}
          >
            <div style={{ color: "#ef4444", fontWeight: 900, fontSize: 16, letterSpacing: "0.15em" }}>
              SOUTHWARK CROWN COURT • FINAL VERDICT
            </div>
            <div
              style={{
                color: "#ffffff",
                fontFamily: "'Hind Siliguri', sans-serif",
                fontWeight: 900,
                fontSize: 27,
                marginTop: 6,
              }}
            >
              {prop.verdictText || "অনির্দিষ্টকালের সাইকিয়াট্রিক হাসপাতাল বন্দিদশা"}
            </div>
            <div style={{ color: "#94a3b8", fontSize: 15, marginTop: 4 }}>
              Defendant: Arion Kurtaj (Unfit to stand trial)
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 30,
              position: "relative",
            }}
          >
            <div
              style={{
                width: 180,
                height: 55,
                backgroundColor: "#78350f",
                borderRadius: 14,
                border: "4px solid #451a03",
                boxShadow: "0 8px 0 #1c0a01, 0 15px 30px rgba(0,0,0,0.6)",
              }}
            />

            <div
              style={{
                position: "absolute",
                top: -80,
                left: "50%",
                marginLeft: 10,
                transformOrigin: "bottom right",
                transform: `rotate(${gavelAngle}deg)`,
                transition: "transform 0.08s ease-in",
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 180,
                  backgroundColor: "#92400e",
                  borderRadius: 8,
                  border: "3px solid #451a03",
                  transform: "rotate(-25deg)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -24,
                  left: -40,
                  width: 100,
                  height: 52,
                  backgroundColor: "#78350f",
                  borderRadius: 10,
                  border: "4px solid #451a03",
                  boxShadow: "0 6px 15px rgba(0,0,0,0.6)",
                }}
              />
            </div>

            {showShockwave && (
              <div
                style={{
                  position: "absolute",
                  top: -40,
                  left: "50%",
                  marginLeft: -20,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  zIndex: 42,
                }}
              >
                <div
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    fontFamily: "Impact, sans-serif",
                    fontSize: 36,
                    padding: "6px 18px",
                    borderRadius: 12,
                    transform: "rotate(-12deg) scale(1.2)",
                    boxShadow: "0 0 30px rgba(239, 68, 68, 0.9)",
                  }}
                >
                  BAM!
                </div>
                <span style={{ fontSize: 44 }}>💥</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    // =========================================================================
    // 6. LEAKED MEDIA GRID & VIRAL VIDEO STORM (ACTION CUTAWAY)
    // =========================================================================
    case "leaked_media_grid": {
      const floatA = Math.sin(frame * 0.06) * 10;
      const floatB = Math.cos(frame * 0.05) * 10;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 40 : 190,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 880 : 980,
            height: 940,
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {/* Confidential Leaked Media Header */}
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <span
              style={{
                display: "inline-block",
                padding: "10px 32px",
                backgroundColor: "rgba(225, 29, 72, 0.2)",
                border: "2px solid #f43f5e",
                borderRadius: 20,
                color: "#f43f5e",
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: "0.15em",
                boxShadow: "0 0 35px rgba(244, 63, 94, 0.5)",
                fontFamily: "system-ui, sans-serif",
              }}
            >
              🚨 CONFIDENTIAL LEAK ARCHIVE 🚨
            </span>
          </div>

          {/* Cards Flex/Absolute Area */}
          <div style={{ position: "relative", width: "100%", height: 320 }}>
            {/* Card 1: Lucia Diner Robbery Clip */}
            <div
              style={{
                position: "absolute",
                left: 15,
                top: 0 + floatA,
                width: 450,
                height: 275,
                backgroundColor: "#1e1b4b",
                borderRadius: 20,
                border: "4px solid #ef4444",
                boxShadow: "0 25px 60px rgba(239, 68, 68, 0.45)",
                transform: "rotate(-3deg)",
                overflow: "hidden",
                padding: 20,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 900,
                    padding: "4px 10px",
                    borderRadius: 6,
                  }}
                >
                  LEAKED CLIP #42
                </span>
                <span style={{ color: "#38bdf8", fontSize: 13, fontWeight: 800, fontFamily: "monospace" }}>
                  00:48 / 02:14
                </span>
              </div>
              <div style={{ marginTop: 40, textAlign: "center" }}>
                <span style={{ fontSize: 50 }}>🎬</span>
                <div style={{ color: "#f8fafc", fontWeight: 900, fontSize: 19, marginTop: 8 }}>
                  GTA VI - Vice City Lucia Robbery
                </div>
                <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>DEBUG BUILD 0.81.4 • CONFIDENTIAL</div>
              </div>
            </div>

            {/* Card 2: Source Code File Leak */}
            <div
              style={{
                position: "absolute",
                right: 15,
                top: 20 + floatB,
                width: 450,
                height: 285,
                backgroundColor: "#090d16",
                borderRadius: 20,
                border: "4px solid #22c55e",
                boxShadow: "0 25px 60px rgba(34, 197, 94, 0.45)",
                transform: "rotate(4deg)",
                overflow: "hidden",
                padding: 20,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    backgroundColor: "#22c55e",
                    color: "#000",
                    fontSize: 12,
                    fontWeight: 900,
                    padding: "4px 10px",
                    borderRadius: 6,
                  }}
                >
                  SOURCE ARCHIVE
                </span>
                <span style={{ color: "#cbd5e1", fontSize: 13, fontFamily: "monospace" }}>3.4 GB</span>
              </div>
              <div style={{ marginTop: 40, textAlign: "center" }}>
                <span style={{ fontSize: 50 }}>📁</span>
                <div style={{ color: "#22c55e", fontWeight: 900, fontSize: 21, fontFamily: "monospace", marginTop: 8 }}>
                  rockstar/gta6_core.tar
                </div>
                <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>C++ / RAGE Engine Source Code</div>
              </div>
            </div>
          </div>

          {/* Viral View Counter Ribbon Below */}
          <div
            style={{
              position: "relative",
              margin: "30px auto 0 auto",
              width: 760,
              backgroundColor: "#0f172a",
              borderRadius: 20,
              border: "3px solid #facc15",
              boxShadow: "0 20px 50px rgba(0,0,0,0.85), 0 0 30px rgba(250, 204, 21, 0.4)",
              padding: "18px 30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <span style={{ fontSize: 36 }}>🔥</span>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#facc15", fontWeight: 900, fontSize: 28, fontFamily: "monospace" }}>
                90,000,000+ VIEWS
              </div>
              <div style={{ color: "#94a3b8", fontSize: 14, fontWeight: 800 }}>
                WORLD RECORD ON TWITTER & REDDIT
              </div>
            </div>
            <span style={{ fontSize: 36 }}>💥</span>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 7. TROPHY PEDESTAL & LEGENDARY HEIST OUTRO
    // =========================================================================
    case "trophy_pedestal": {
      const float = Math.sin(frame * 0.08) * 10;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 50 : 240,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 820 : 940,
            zIndex: 35,
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Universal Trophy Header Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <span
              style={{
                backgroundColor: "rgba(250, 204, 21, 0.2)",
                border: "2px solid #facc15",
                borderRadius: 20,
                padding: "8px 28px",
                color: "#facc15",
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.15em",
                boxShadow: "0 0 25px rgba(250, 204, 21, 0.45)",
                fontFamily: "system-ui, sans-serif",
              }}
            >
              ★ HALL OF FAME LEGEND ★
            </span>
          </div>

          {/* Glowing Golden Trophy Shield */}
          <div
            style={{
              transform: `translateY(${float}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 170,
                height: 170,
                borderRadius: "50%",
                background: "radial-gradient(circle, #fde047 0%, #ca8a04 70%, #713f12 100%)",
                border: "6px solid #fef08a",
                boxShadow: "0 0 60px rgba(250, 204, 21, 0.75), 0 25px 45px rgba(0,0,0,0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 84,
              }}
            >
              👑
            </div>

            {/* Fire TV Stick in Trophy Holder */}
            <div
              style={{
                marginTop: -22,
                backgroundColor: "#18181b",
                border: "3px solid #facc15",
                borderRadius: 14,
                padding: "8px 26px",
                color: "#facc15",
                fontWeight: 900,
                fontSize: 19,
                fontFamily: "system-ui",
                boxShadow: "0 12px 30px rgba(0,0,0,0.85)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span>🔥</span>
              <span>AMAZON FIRE TV STICK</span>
            </div>
          </div>

          {/* Outro Call-To-Action Box */}
          <div
            style={{
              marginTop: 35,
              width: "100%",
              backgroundColor: "rgba(15, 23, 42, 0.96)",
              border: "3px solid #facc15",
              borderRadius: 24,
              padding: "24px 32px",
              boxShadow: "0 25px 65px rgba(0,0,0,0.85)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                backgroundColor: "#ca8a04",
                color: "#000000",
                display: "inline-block",
                padding: "5px 18px",
                borderRadius: 20,
                fontWeight: 900,
                fontSize: 14,
                marginBottom: 10,
              }}
            >
              {prop.trophyBadge || "★ গেমিং ইতিহাসের কিংবদন্তি হ্যাক ★"}
            </div>
            <div
              style={{
                color: "#ffffff",
                fontFamily: "'Hind Siliguri', sans-serif",
                fontWeight: 900,
                fontSize: isLandscape ? 24 : 28,
                lineHeight: 1.35,
              }}
            >
              {prop.trophyTitle || "একটি টিভি রিমোট ও ২ বিলিয়ন ডলারের হ্যাক!"}
            </div>
            <div
              style={{
                color: "#fde047",
                fontFamily: "'Hind Siliguri', sans-serif",
                fontWeight: 700,
                fontSize: isLandscape ? 18 : 22,
                marginTop: 8,
              }}
            >
              {prop.trophySubtext || "এমন জিনিয়াসের কি এই পরিণতি প্রাপ্য ছিল? কমেন্টে জানান! 👇"}
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 8. UNIVERSAL DYNAMIC ACTION CARD (FALLBACK FOR ANY STORY TOPIC!)
    // =========================================================================
    case "dynamic_action": {
      const float = Math.sin(frame * 0.05) * 6;

      return (
        <div
          style={{
            position: "absolute",
            top: (prop.top ?? (isLandscape ? 90 : 360)) + float,
            left: "50%",
            transform: "translateX(-50%)",
            width: prop.width ?? (isLandscape ? 850 : 960),
            backgroundColor: "rgba(15, 23, 42, 0.95)",
            border: "4px solid #38bdf8",
            borderRadius: 24,
            padding: "24px 32px",
            boxShadow: "0 25px 70px rgba(0,0,0,0.8), 0 0 35px rgba(56, 189, 248, 0.3)",
            zIndex: 35,
            backdropFilter: "blur(12px)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 32 }}>{prop.actionIcon || "⚡"}</span>
              <div>
                <span
                  style={{
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    fontSize: 12,
                    fontWeight: 900,
                    padding: "3px 10px",
                    borderRadius: 6,
                  }}
                >
                  {prop.actionBadge || "বাস্তব দৃশ্য"}
                </span>
                <div style={{ color: "#ffffff", fontSize: 22, fontWeight: 900, marginTop: 4 }}>
                  {prop.actionTitle || "বিশেষ কার্যক্রম"}
                </div>
              </div>
            </div>
          </div>

          {prop.actionDesc && (
            <div
              style={{
                fontFamily: "'Hind Siliguri', sans-serif",
                fontSize: 19,
                fontWeight: 600,
                color: "#cbd5e1",
                lineHeight: 1.4,
                marginBottom: 14,
              }}
            >
              {prop.actionDesc}
            </div>
          )}

          {prop.actionPoints && prop.actionPoints.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {prop.actionPoints.map((pt, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: "rgba(56, 189, 248, 0.08)",
                    border: "1px solid rgba(56, 189, 248, 0.2)",
                    borderRadius: 10,
                    padding: "8px 14px",
                    color: "#f8fafc",
                    fontSize: 17,
                    fontWeight: 700,
                    fontFamily: "'Hind Siliguri', sans-serif",
                  }}
                >
                  <span style={{ color: "#38bdf8" }}>✓</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // =========================================================================
    // 9. CARD PROGRESS FIT (ML Bhaiya Style: CV -> Model -> Job Fit)
    // =========================================================================
    case "card_progress_fit": {
      const progress = Math.min(1, Math.max(0, (frame - 10) / 35));
      const fillPercent = Math.round(progress * (prop.progressPercent || 78));
      const cardScale = Math.min(1, Math.max(0, frame / 14));

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 120 : 340,
            left: "50%",
            transform: `translateX(-50%) scale(${cardScale})`,
            backgroundColor: "#161b22",
            borderRadius: 24,
            border: "2px solid #30363d",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 35px rgba(45, 212, 191, 0.2)",
            padding: isLandscape ? "24px 38px" : "22px 28px",
            zIndex: 35,
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: isLandscape ? 480 : 360,
          }}
        >
          {/* Top Row: Flow Icons */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(99, 102, 241, 0.15)",
                  border: "2px solid #818cf8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                }}
              >
                📄
              </div>
              <span style={{ color: "#94a3b8", fontSize: 20 }}>➔</span>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(45, 212, 191, 0.15)",
                  border: "2px solid #2dd4bf",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                }}
              >
                🤖
              </div>
              <span style={{ color: "#94a3b8", fontSize: 20 }}>➔</span>
            </div>

            <div
              style={{
                color: "#2dd4bf",
                fontFamily: "system-ui, sans-serif",
                fontSize: isLandscape ? 22 : 19,
                fontWeight: 900,
              }}
            >
              {prop.fitTitle || "Job-এ কতটা Fit?"}
            </div>
          </div>

          {/* Progress Bar Container */}
          <div
            style={{
              width: "100%",
              height: 22,
              backgroundColor: "#0d1117",
              borderRadius: 12,
              border: "2px solid #30363d",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                width: `${fillPercent}%`,
                height: "100%",
                background: "linear-gradient(90deg, #14b8a6 0%, #2dd4bf 50%, #4ade80 100%)",
                borderRadius: 10,
                boxShadow: "0 0 16px rgba(45, 212, 191, 0.8)",
                transition: "width 0.1s ease-out",
              }}
            />
          </div>
        </div>
      );
    }

    // =========================================================================
    // 10. FILE TRANSFER FLIGHT (Parabolic Flight from Rafi to Sakib)
    // =========================================================================
    case "file_transfer_flight": {
      const flightDuration = 26;
      const progress = Math.min(1, Math.max(0, (frame - 6) / flightDuration));

      // Parabolic Arc: start left (30%), end right (70%)
      const startX = isLandscape ? 28 : 22;
      const endX = isLandscape ? 72 : 78;
      const currentX = startX + progress * (endX - startX);

      // Arc Peak in Middle
      const arcHeight = Math.sin(progress * Math.PI) * (isLandscape ? 140 : 180);
      const baseY = isLandscape ? 480 : 760;
      const currentY = baseY - arcHeight;

      const rotation = Math.sin(progress * Math.PI * 2) * 12;
      const scale = 0.9 + Math.sin(progress * Math.PI) * 0.25;

      return (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 40 }}>
          {/* File Card in Flight */}
          <div
            style={{
              position: "absolute",
              left: `${currentX}%`,
              top: `${currentY}px`,
              transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
              backgroundColor: "#ffffff",
              borderRadius: 20,
              padding: "16px 24px",
              boxShadow: "0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(249, 115, 22, 0.5)",
              border: "3px solid #f97316",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              width: 170,
            }}
          >
            <div style={{ fontSize: 44 }}>🪐</div>
            <div
              style={{
                color: "#0f172a",
                fontFamily: "monospace",
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              {prop.fileName || "model.ipynb"}
            </div>
            <span
              style={{
                backgroundColor: "#f97316",
                color: "#ffffff",
                fontSize: 10,
                fontWeight: 900,
                padding: "2px 8px",
                borderRadius: 6,
              }}
            >
              JUPYTER
            </span>
          </div>

          {/* Landing Delivered Pill Badge on Right after transfer */}
          {progress >= 0.85 && (
            <div
              style={{
                position: "absolute",
                top: isLandscape ? 320 : 600,
                right: isLandscape ? "18%" : "12%",
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "2px solid #22c55e",
                borderRadius: 20,
                padding: "8px 20px",
                color: "#4ade80",
                fontWeight: 900,
                fontSize: 15,
                fontFamily: "system-ui",
                boxShadow: "0 10px 25px rgba(34, 197, 94, 0.4)",
              }}
            >
              ⌛ ৫ মিনিট...
            </div>
          )}
        </div>
      );
    }

    // =========================================================================
    // 11. DARAZ BROWSER NETWORK TAB (Live E-Commerce Search & XHR Inspector)
    // =========================================================================
    case "daraz_browser_network": {
      const typeLetters = Math.min(9, Math.floor(Math.max(0, (frame - 15) / 3.5)));
      const fullQuery = prop.searchQuery || "Headphone";
      const currentQuery = fullQuery.substring(0, typeLetters);
      const cursorVisible = frame % 16 > 7;

      // Mouse cursor position
      const mouseProgress = Math.min(1, Math.max(0, (frame - 10) / 40));
      const cursorX = mouseProgress < 0.4 ? 220 : mouseProgress < 0.7 ? 280 : 540;
      const cursorY = mouseProgress < 0.4 ? 170 : mouseProgress < 0.7 ? 170 : 80;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 60 : 260,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 980 : 1020,
            height: isLandscape ? 580 : 700,
            backgroundColor: "#0d1117",
            borderRadius: 22,
            border: "3px solid #30363d",
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.9), 0 0 40px rgba(249, 115, 22, 0.25)",
            zIndex: 35,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          {/* Browser Window Header */}
          <div
            style={{
              backgroundColor: "#161b22",
              padding: "14px 20px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              borderBottom: "2px solid #30363d",
            }}
          >
            {/* macOS Window Controls */}
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#ef4444" }} />
              <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#f59e0b" }} />
              <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#10b981" }} />
            </div>

            {/* URL Bar */}
            <div
              style={{
                flex: 1,
                backgroundColor: "#090d16",
                borderRadius: 10,
                padding: "6px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "#94a3b8",
                fontSize: 14,
                fontFamily: "system-ui",
                border: "1px solid #30363d",
              }}
            >
              <span>🔒</span>
              <span style={{ color: "#f8fafc", fontWeight: 700 }}>
                {prop.browserUrl || "daraz.com.bd"}
              </span>
            </div>
          </div>

          {/* Browser Inner Content (Split View: Web Shop on Left, DevTools on Right) */}
          <div style={{ display: "flex", height: "calc(100% - 58px)" }}>
            {/* Left Column: Daraz Store Interface */}
            <div
              style={{
                width: isLandscape ? "45%" : "48%",
                backgroundColor: "#f8fafc",
                display: "flex",
                flexDirection: "column",
                borderRight: "3px solid #30363d",
              }}
            >
              {/* Daraz Orange Nav Header */}
              <div
                style={{
                  backgroundColor: "#f85606",
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ color: "#ffffff", fontWeight: 900, fontSize: 20, fontFamily: "system-ui" }}>
                  daraz
                </div>
                {/* Search Bar */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: "#ffffff",
                    borderRadius: 6,
                    padding: "6px 12px",
                    display: "flex",
                    alignItems: "center",
                    color: "#0f172a",
                    fontWeight: 700,
                    fontSize: 14,
                    fontFamily: "system-ui",
                  }}
                >
                  <span>{currentQuery}</span>
                  {cursorVisible && <span style={{ color: "#f85606", fontWeight: 900 }}>|</span>}
                </div>
              </div>

              {/* Product Grid Mockup */}
              <div
                style={{
                  padding: 16,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 12,
                  flex: 1,
                }}
              >
                {[
                  { icon: "🎧", name: "Pro Headset" },
                  { icon: "⌚", name: "Smart Watch" },
                  { icon: "👟", name: "Air Runners" },
                  { icon: "📱", name: "Smartphone" },
                  { icon: "🎒", name: "Laptop Bag" },
                  { icon: "💡", name: "Smart Bulb" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: "#ffffff",
                      borderRadius: 10,
                      border: "1.5px solid #e2e8f0",
                      padding: 10,
                      textAlign: "center",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.04)",
                    }}
                  >
                    <div style={{ fontSize: 28 }}>{item.icon}</div>
                    <div style={{ fontSize: 10, color: "#64748b", marginTop: 4, fontWeight: 700 }}>
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Chrome DevTools Network Tab */}
            <div
              style={{
                width: isLandscape ? "55%" : "52%",
                backgroundColor: "#161b22",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* DevTools Menu Bar */}
              <div
                style={{
                  backgroundColor: "#0d1117",
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 13,
                  fontFamily: "system-ui",
                  borderBottom: "1px solid #30363d",
                }}
              >
                <span style={{ color: "#8b949e" }}>Elements</span>
                <span style={{ color: "#8b949e" }}>Console</span>
                <span style={{ color: "#8b949e" }}>Sources</span>
                <span
                  style={{
                    color: "#58a6ff",
                    fontWeight: 900,
                    borderBottom: "2px solid #58a6ff",
                    paddingBottom: 2,
                  }}
                >
                  Network
                </span>
                <span style={{ color: "#8b949e" }}>Performance</span>
              </div>

              {/* DevTools Filter Bar */}
              <div
                style={{
                  backgroundColor: "#161b22",
                  padding: "8px 14px",
                  display: "flex",
                  gap: 8,
                  fontSize: 11,
                  fontFamily: "system-ui",
                  borderBottom: "1px solid #30363d",
                }}
              >
                <span style={{ color: "#8b949e" }}>All</span>
                <span
                  style={{
                    backgroundColor: "#1f6feb",
                    color: "#ffffff",
                    padding: "2px 8px",
                    borderRadius: 10,
                    fontWeight: 800,
                  }}
                >
                  Fetch/XHR
                </span>
                <span style={{ color: "#8b949e" }}>Doc</span>
                <span style={{ color: "#8b949e" }}>JS</span>
                <span style={{ color: "#8b949e" }}>CSS</span>
              </div>

              {/* Network Requests Table */}
              <div style={{ flex: 1, padding: 12 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "monospace" }}>
                  <thead>
                    <tr style={{ color: "#8b949e", textAlign: "left", borderBottom: "1px solid #30363d" }}>
                      <th style={{ paddingBottom: 6 }}>Name</th>
                      <th style={{ paddingBottom: 6 }}>Status</th>
                      <th style={{ paddingBottom: 6 }}>Type</th>
                      <th style={{ paddingBottom: 6 }}>Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {frame > 22 && (
                      <tr
                        style={{
                          color: "#f0f6fc",
                          backgroundColor: "rgba(56, 189, 248, 0.12)",
                          borderBottom: "1px solid #21262d",
                        }}
                      >
                        <td style={{ padding: "8px 4px", color: "#58a6ff", fontWeight: 700 }}>
                          /api/v2/search?q=headphone
                        </td>
                        <td style={{ padding: "8px 4px", color: "#3fb950", fontWeight: 900 }}>200</td>
                        <td style={{ padding: "8px 4px", color: "#8b949e" }}>xhr</td>
                        <td style={{ padding: "8px 4px", color: "#8b949e" }}>3.4 kB</td>
                      </tr>
                    )}
                    {frame > 35 && (
                      <tr style={{ color: "#8b949e" }}>
                        <td style={{ padding: "8px 4px" }}>/api/v1/recommendations</td>
                        <td style={{ padding: "8px 4px", color: "#3fb950" }}>200</td>
                        <td style={{ padding: "8px 4px" }}>xhr</td>
                        <td style={{ padding: "8px 4px" }}>1.8 kB</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Animated Mouse Cursor Pointer */}
          <div
            style={{
              position: "absolute",
              left: cursorX,
              top: cursorY,
              fontSize: 26,
              transform: "translate(-2px, -2px)",
              filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
              transition: "left 0.2s ease, top 0.2s ease",
            }}
          >
            🖱️
          </div>
        </div>
      );
    }

    // =========================================================================
    // 12. RESTAURANT API ANALOGY (Customer Table <-> Waiter API <-> Kitchen)
    // =========================================================================
    case "restaurant_api_analogy": {
      // Waiter back & forth cycle (0 to 1 to 0)
      const cycle = (frame % 80) / 80;
      const waiterProgress = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
      const waiterX = 320 + waiterProgress * 380;
      const carriesFood = cycle >= 0.5;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 80 : 320,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 960 : 1000,
            height: isLandscape ? 560 : 720,
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {/* Top Stage Header */}
          <div style={{ textAlign: "center", marginBottom: 25 }}>
            <span
              style={{
                backgroundColor: "#161b22",
                border: "2px solid #f59e0b",
                color: "#f59e0b",
                fontSize: 18,
                fontWeight: 900,
                padding: "8px 24px",
                borderRadius: 20,
                boxShadow: "0 0 20px rgba(245, 158, 11, 0.4)",
              }}
            >
              🍽️ চলুন, একটা রেস্টুরেন্টে যাই
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              padding: "0 40px",
            }}
          >
            {/* Left: Customer Table (আপনি / কাস্টমার) */}
            <div
              style={{
                width: 260,
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "3px solid #6366f1",
                borderRadius: 22,
                padding: "20px 24px",
                textAlign: "center",
                boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "rgba(99, 102, 241, 0.2)",
                  color: "#818cf8",
                  padding: "4px 14px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 900,
                  marginBottom: 10,
                }}
              >
                📍 ধানমন্ডি
              </div>
              <div style={{ fontSize: 50, marginBottom: 8 }}>👩‍💼</div>
              <div style={{ color: "#ffffff", fontWeight: 900, fontSize: 20 }}>
                {prop.restaurantCustomer || "আপনি (User)"}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>
                টেবিলে বসে খাবারের অর্ডার দিচ্ছেন
              </div>
            </div>

            {/* Connecting Conveyor Belt Arrow */}
            <div
              style={{
                flex: 1,
                height: 6,
                background: "repeating-linear-gradient(90deg, #38bdf8 0, #38bdf8 12px, transparent 12px, transparent 24px)",
                margin: "0 20px",
                position: "relative",
              }}
            />

            {/* Right: Kitchen Box (MODEL / BACKEND) */}
            <div
              style={{
                width: 260,
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "3px solid #f97316",
                borderRadius: 22,
                padding: "20px 24px",
                textAlign: "center",
                boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "rgba(249, 115, 22, 0.2)",
                  color: "#fb923c",
                  padding: "4px 14px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 900,
                  marginBottom: 10,
                }}
              >
                🔥 কিচেন (Backend / Model)
              </div>
              <div style={{ fontSize: 50, marginBottom: 8 }}>👨‍🍳</div>
              <div style={{ color: "#ffffff", fontWeight: 900, fontSize: 20 }}>
                {prop.kitchenLabel || "KITCHEN"}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>
                ভেতরে খাবার তৈরি / প্রসেসিং হচ্ছে
              </div>
            </div>

            {/* Running Waiter Avatar (The API) */}
            <div
              style={{
                position: "absolute",
                left: waiterX,
                top: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: "#0f172a",
                border: "3px solid #38bdf8",
                borderRadius: 18,
                padding: "10px 18px",
                boxShadow: "0 10px 30px rgba(56, 189, 248, 0.5)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ fontSize: 28 }}>{carriesFood ? "🍲" : "📋"}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ color: "#38bdf8", fontWeight: 900, fontSize: 14 }}>
                  API (ওয়েটার)
                </div>
                <div style={{ color: "#ffffff", fontSize: 11, fontWeight: 700 }}>
                  {carriesFood ? "খাবার ডেলিভারি ➔" : "অর্ডার নিয়ে যাচ্ছে ➔"}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 13. SMARTPHONE API JSON (App Request -> API Server -> Formatted JSON)
    // =========================================================================
    case "smartphone_api_json": {
      const pulse = Math.sin(frame * 0.15) * 6 + 18;

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 70 : 260,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 960 : 1000,
            height: isLandscape ? 580 : 720,
            zIndex: 35,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left: Smartphone App Mockup */}
          <div
            style={{
              width: isLandscape ? 280 : 310,
              backgroundColor: "#ffffff",
              borderRadius: 32,
              border: "6px solid #1e293b",
              boxShadow: "0 25px 65px rgba(0, 0, 0, 0.9)",
              overflow: "hidden",
              padding: "18px 20px",
            }}
          >
            {/* App Header */}
            <div
              style={{
                backgroundColor: "#22c55e",
                color: "#ffffff",
                padding: "10px 16px",
                borderRadius: 14,
                fontWeight: 900,
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 16,
              }}
            >
              <span>💼</span>
              <span>Job Portal App</span>
            </div>

            {/* Resume Chips */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
              <div
                style={{
                  backgroundColor: "#f1f5f9",
                  border: "1.5px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "8px 12px",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                📄 Resume.pdf (Uploaded)
              </div>
              <div
                style={{
                  backgroundColor: "#f1f5f9",
                  border: "1.5px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "8px 12px",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                🎯 Data Analyst JD
              </div>
            </div>

            {/* Check Fit Button */}
            <div
              style={{
                backgroundColor: "#16a34a",
                color: "#ffffff",
                textAlign: "center",
                padding: "12px",
                borderRadius: 14,
                fontWeight: 900,
                fontSize: 15,
                boxShadow: "0 4px 15px rgba(22, 163, 74, 0.4)",
              }}
            >
              Check Fit ➔
            </div>
          </div>

          {/* Center: Glowing API Gateway Box */}
          <div style={{ textAlign: "center", margin: "0 14px" }}>
            <div
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "3px dashed #2dd4bf",
                borderRadius: 24,
                padding: "18px 24px",
                boxShadow: `0 0 ${pulse}px rgba(45, 212, 191, 0.45)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#0d9488",
                  color: "#ffffff",
                  fontSize: 12,
                  fontWeight: 900,
                  padding: "4px 12px",
                  borderRadius: 8,
                  display: "inline-block",
                  marginBottom: 8,
                }}
              >
                API
              </div>
              <div style={{ fontSize: 40, marginBottom: 6 }}>🤖</div>
              <div style={{ color: "#f8fafc", fontWeight: 900, fontSize: 16 }}>
                Resume Model
              </div>
              <div
                style={{
                  color: "#2dd4bf",
                  fontSize: 11,
                  fontFamily: "monospace",
                  marginTop: 6,
                }}
              >
                {prop.apiEndpoint || "https://api.rafi.dev/score"}
              </div>
            </div>
          </div>

          {/* Right: Response JSON Window */}
          <div
            style={{
              width: isLandscape ? 340 : 360,
              backgroundColor: "#090d16",
              borderRadius: 20,
              border: "3px solid #38bdf8",
              boxShadow: "0 25px 60px rgba(0,0,0,0.9), 0 0 30px rgba(56, 189, 248, 0.35)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                backgroundColor: "#1e293b",
                padding: "10px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                color: "#38bdf8",
                fontSize: 13,
                fontWeight: 800,
                fontFamily: "monospace",
              }}
            >
              <span>{`{ }`} JSON Response</span>
              <span style={{ color: "#4ade80" }}>200 OK</span>
            </div>
            <pre
              style={{
                margin: 0,
                padding: "16px 20px",
                color: "#e2e8f0",
                fontSize: 13,
                fontFamily: "monospace",
                lineHeight: 1.5,
              }}
            >
              {`{\n  "score": 80,\n  "strengths": [\n    "Python",\n    "SQL"\n  ],\n  "missing": [\n    "Docker"\n  ]\n}`}
            </pre>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 14. FASTAPI PILLARS & SWAGGER UI (4 Feature Cards + REST Endpoints)
    // =========================================================================
    case "fastapi_pillars_swagger": {
      const pillars = prop.pillarItems || [
        { number: "১", icon: "⚡", title: "নামেই Fast", subtitle: "Python-এর দ্রুততম Framework-গুলোর একটা" },
        { number: "২", icon: "🔀", title: "Async Support", subtitle: "এক Waiter, অনেক টেবিল" },
        { number: "৩", icon: "🛡️", title: "Data Validation", subtitle: "ভুল Data নিজেই আটকায়" },
        { number: "৪", icon: "📄", title: "Auto Documentation", subtitle: "সুন্দর Page থেকে সরাসরি Test" },
      ];

      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 60 : 240,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 980 : 1020,
            height: isLandscape ? 600 : 720,
            zIndex: 35,
            pointerEvents: "none",
            display: "flex",
            gap: 20,
          }}
        >
          {/* Left Column: 4 Numbered Feature Cards */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ color: "#2dd4bf", fontSize: 24, fontWeight: 900, marginBottom: 4 }}>
              ⚡ FastAPI কেন?
            </div>

            {pillars.map((item, idx) => {
              const cardDelay = idx * 10;
              const cardOpacity = Math.min(1, Math.max(0, (frame - cardDelay) / 12));

              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    border: "2px solid #334155",
                    borderRadius: 16,
                    padding: "12px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    opacity: cardOpacity,
                    transform: `translateX(${(1 - cardOpacity) * -30}px)`,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      backgroundColor: "#0d9488",
                      color: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 900,
                      fontSize: 15,
                    }}
                  >
                    {item.number}
                  </div>
                  <div>
                    <div style={{ color: "#ffffff", fontWeight: 900, fontSize: 16 }}>
                      <span>{item.icon} </span>
                      <span>{item.title}</span>
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 2 }}>
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Bottom Target Badges */}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <span style={{ backgroundColor: "#1e293b", border: "1px solid #0d9488", color: "#2dd4bf", padding: "4px 12px", borderRadius: 12, fontSize: 12, fontWeight: 800 }}>
                🚀 AI Startup
              </span>
              <span style={{ backgroundColor: "#1e293b", border: "1px solid #38bdf8", color: "#38bdf8", padding: "4px 12px", borderRadius: 12, fontSize: 12, fontWeight: 800 }}>
                🏢 বড় Company
              </span>
            </div>
          </div>

          {/* Right Column: Live Swagger UI Mockup */}
          <div
            style={{
              flex: 1.1,
              backgroundColor: "#ffffff",
              borderRadius: 22,
              border: "3px solid #0d9488",
              boxShadow: "0 25px 65px rgba(0,0,0,0.85)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Swagger Top Header */}
            <div
              style={{
                backgroundColor: "#0f172a",
                padding: "14px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ color: "#ffffff", fontWeight: 900, fontSize: 15, fontFamily: "monospace" }}>
                ⚡ Resume API <span style={{ color: "#64748b" }}>/docs</span>
              </div>
              <span style={{ backgroundColor: "#0d9488", color: "#ffffff", fontSize: 10, fontWeight: 900, padding: "2px 8px", borderRadius: 4 }}>
                OAS 3.0
              </span>
            </div>

            {/* REST Endpoints List */}
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              {[
                { method: "GET", path: "/jobs", bg: "#eff6ff", border: "#3b82f6", text: "#1d4ed8" },
                { method: "POST", path: "/score", bg: "#f0fdf4", border: "#22c55e", text: "#15803d" },
                { method: "PUT", path: "/resume/{id}", bg: "#fffbeb", border: "#f59e0b", text: "#b45309" },
                { method: "DELETE", path: "/resume/{id}", bg: "#fef2f2", border: "#ef4444", text: "#b91c1c" },
              ].map((ep, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: ep.bg,
                    border: `1.5px solid ${ep.border}`,
                    borderRadius: 8,
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontFamily: "monospace",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ backgroundColor: ep.border, color: "#ffffff", fontWeight: 900, fontSize: 11, padding: "2px 8px", borderRadius: 4 }}>
                      {ep.method}
                    </span>
                    <span style={{ color: "#0f172a", fontWeight: 800, fontSize: 13 }}>
                      {ep.path}
                    </span>
                  </div>
                  {i === 1 && (
                    <span style={{ backgroundColor: "#22c55e", color: "#ffffff", fontSize: 10, fontWeight: 900, padding: "3px 8px", borderRadius: 4 }}>
                      Try it out ▶
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 15. PUNCHLINE FREEZE (Center Spotlight & Bold Highlight)
    // =========================================================================
    case "punchline_freeze": {
      return (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 140 : 380,
            left: "50%",
            transform: "translateX(-50%)",
            width: isLandscape ? 840 : 920,
            textAlign: "center",
            zIndex: 40,
            pointerEvents: "none",
          }}
        >
          {/* Top Badge */}
          <div style={{ marginBottom: 20 }}>
            <span
              style={{
                backgroundColor: "#dc2626",
                color: "#ffffff",
                fontSize: 15,
                fontWeight: 900,
                padding: "6px 20px",
                borderRadius: 20,
                boxShadow: "0 0 20px rgba(220, 38, 38, 0.6)",
              }}
            >
              {prop.actionBadge || "⚠️ আসল চ্যালেঞ্জ"}
            </span>
          </div>

          {/* Big Center Punch Text */}
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.94)",
              border: "3px solid #f59e0b",
              borderRadius: 24,
              padding: "28px 36px",
              boxShadow: "0 25px 70px rgba(0, 0, 0, 0.9), 0 0 40px rgba(245, 158, 11, 0.35)",
            }}
          >
            <div
              style={{
                fontFamily: "'Hind Siliguri', sans-serif",
                fontSize: isLandscape ? 36 : 30,
                fontWeight: 900,
                color: "#ffffff",
                lineHeight: 1.4,
              }}
            >
              {prop.freezeHeadline || "বেশিরভাগ নতুন AI Engineer-ও উত্তর জানে না"}
            </div>
          </div>
        </div>
      );
    }

case "progressive_flow_diagram": {
      const defaultNodes = [
        { id: "client", label: "Client App", icon: "📱", sublabel: "Next.js / Flutter", highlight: false },
        { id: "gateway", label: "API Gateway", icon: "⚡", sublabel: "FastAPI Router", highlight: true },
        { id: "ai_model", label: "AI Model", icon: "🧠", sublabel: "LLM / PyTorch", highlight: false },
        { id: "db", label: "Vector DB", icon: "💾", sublabel: "Qdrant / PGVector", highlight: false },
      ];
      const nodes = (prop.flowNodes && prop.flowNodes.length > 0) ? prop.flowNodes : ((prop as any).nodes && (prop as any).nodes.length > 0) ? (prop as any).nodes : defaultNodes;
      const count = nodes.length;

      return (
        <div
          style={{
            position: "absolute",
            top: prop.top ?? (isLandscape ? 80 : 420),
            left: "50%",
            transform: "translateX(-50%)",
            width: prop.width ?? (isLandscape ? 980 : 940),
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {/* Header pill */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <span
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                border: "1.5px solid #38bdf8",
                color: "#38bdf8",
                fontSize: 14,
                fontWeight: 900,
                padding: "6px 22px",
                borderRadius: 20,
                boxShadow: "0 0 25px rgba(56, 189, 248, 0.4)",
                fontFamily: "system-ui, sans-serif",
                letterSpacing: "0.08em",
              }}
            >
              {((prop as any).flowHeader || (prop as any).flowTitle || "⚡ SYSTEM ARCHITECTURE FLOW")}
            </span>
          </div>

          {/* Nodes Container */}
          <div
            style={{
              backgroundColor: "rgba(10, 15, 30, 0.92)",
              border: "1.5px solid rgba(255, 255, 255, 0.12)",
              borderRadius: 24,
              padding: isLandscape ? "32px 36px" : "36px 20px",
              boxShadow: "0 25px 60px rgba(0, 0, 0, 0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
            }}
          >
            {nodes.map((node: any, i: number) => {
              // Progressive Disclosure Timing (Nodes appear in sequence)
              const nodeStartFrame = i * 14;
              const nodeProgress = Math.min(1, Math.max(0, (frame - nodeStartFrame) / 12));
              const nodeScale = 0.8 + 0.2 * nodeProgress;
              const nodeOpacity = nodeProgress;

              // Focus + Context dimming
              const isHighlight = node.highlight || (frame >= 40 && i === 1);
              const cardOpacity = nodeOpacity < 1 ? nodeOpacity : (isHighlight ? 1.0 : 0.65);

              // Connector edge after this node (except last)
              const hasNext = i < count - 1;
              const edgeStartFrame = nodeStartFrame + 8;
              const edgeProgress = Math.min(1, Math.max(0, (frame - edgeStartFrame) / 14));
              const dotTravel = (frame * 3) % 80;

              return (
                <React.Fragment key={node.id || i}>
                  {/* Node Box */}
                  <div
                    style={{
                      opacity: cardOpacity,
                      transform: `scale(${nodeScale})`,
                      transition: "opacity 0.2s ease",
                      backgroundColor: isHighlight ? "rgba(14, 165, 233, 0.18)" : "rgba(30, 41, 59, 0.7)",
                      border: `2px solid ${isHighlight ? "#38bdf8" : "rgba(255, 255, 255, 0.16)"}`,
                      borderRadius: 18,
                      padding: isLandscape ? "18px 20px" : "16px 14px",
                      textAlign: "center",
                      minWidth: isLandscape ? 160 : 130,
                      boxShadow: isHighlight
                        ? "0 0 30px rgba(56, 189, 248, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)"
                        : "0 8px 20px rgba(0,0,0,0.4)",
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 6 }}>{node.icon || "📦"}</div>
                    <div
                      style={{
                        fontFamily: "'Hind Siliguri', sans-serif",
                        fontWeight: 800,
                        fontSize: 16,
                        color: "#ffffff",
                      }}
                    >
                      {node.label}
                    </div>
                    {node.sublabel && (
                      <div
                        style={{
                          fontSize: 11,
                          color: isHighlight ? "#7dd3fc" : "#94a3b8",
                          fontFamily: "monospace",
                          marginTop: 4,
                        }}
                      >
                        {node.sublabel}
                      </div>
                    )}
                  </div>

                  {/* Flowing Connector Arrow */}
                  {hasNext && (
                    <div
                      style={{
                        flex: 1,
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        height: 40,
                        margin: "0 8px",
                      }}
                    >
                      <svg width="100%" height="24" viewBox="0 0 100 24" preserveAspectRatio="none">
                        {/* Static track */}
                        <line
                          x1="0"
                          y1="12"
                          x2="100"
                          y2="12"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="3"
                        />
                        {/* Marching animated pulse line */}
                        {edgeProgress > 0 && (
                          <line
                            x1="0"
                            y1="12"
                            x2={100 * edgeProgress}
                            y2="12"
                            stroke="#06b6d4"
                            strokeWidth="3"
                            strokeDasharray="6 4"
                            strokeDashoffset={-frame * 1.5}
                          />
                        )}
                        {/* Traveling packet dot */}
                        {edgeProgress >= 0.8 && (
                          <circle
                            cx={dotTravel}
                            cy="12"
                            r="4"
                            fill="#38bdf8"
                            filter="drop-shadow(0 0 6px #38bdf8)"
                          />
                        )}
                      </svg>
                      {/* Direction arrow head */}
                      <span
                        style={{
                          position: "absolute",
                          right: -4,
                          color: edgeProgress > 0.5 ? "#06b6d4" : "rgba(255,255,255,0.2)",
                          fontSize: 14,
                          fontWeight: 900,
                        }}
                      >
                        ▶
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      );
    }

    // =========================================================================
    // 17. ANIMATED DATA CHART (iArt data-animation-skills: frame-driven scaleY & tabular-nums)
    // =========================================================================
    case "animated_data_chart": {
      const defaultBars = [
        { label: "Flask", value: 3200, unit: "req/s", color: "#f87171" },
        { label: "Django", value: 2800, unit: "req/s", color: "#fb923c" },
        { label: "Node.js", value: 6500, unit: "req/s", color: "#38bdf8" },
        { label: "FastAPI", value: 9200, unit: "req/s", color: "#10b981" },
      ];
      const bars = prop.chartBars && prop.chartBars.length > 0 ? prop.chartBars : defaultBars;
      const maxVal = prop.chartMaxVal || Math.max(...bars.map((b) => b.value), 10000);

      return (
        <div
          style={{
            position: "absolute",
            top: prop.top ?? (isLandscape ? 70 : 420),
            left: "50%",
            transform: "translateX(-50%)",
            width: prop.width ?? (isLandscape ? 880 : 920),
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.94)",
              border: "1.5px solid rgba(255, 255, 255, 0.15)",
              borderRadius: 24,
              padding: "28px 36px",
              boxShadow: "0 25px 60px rgba(0,0,0,0.85)",
            }}
          >
            {/* Title & Badge */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <span
                  style={{
                    backgroundColor: "rgba(16, 185, 129, 0.18)",
                    border: "1px solid #10b981",
                    color: "#34d399",
                    fontSize: 12,
                    fontWeight: 800,
                    padding: "4px 14px",
                    borderRadius: 12,
                    fontFamily: "monospace",
                  }}
                >
                  {(prop as any).chartBadge || "BENCHMARK STATS"}
                </span>
                <div
                  style={{
                    fontFamily: "'Hind Siliguri', sans-serif",
                    fontWeight: 900,
                    fontSize: 22,
                    color: "#ffffff",
                    marginTop: 6,
                  }}
                >
                  {prop.chartTitle || "পারফরম্যান্স ও স্পিড তুলনা"}
                </div>
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, fontFamily: "monospace" }}>higher is better ↑</div>
            </div>

            {/* Bars Area */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                height: 240,
                borderBottom: "2px solid rgba(255, 255, 255, 0.15)",
                paddingBottom: 8,
              }}
            >
              {bars.map((b, i) => {
                // Staggered frame-driven bar growth (scaleY: 0 -> 1)
                const startFrame = i * 8;
                const progress = Math.min(1, Math.max(0, (frame - startFrame) / 22));
                // easeOutCubic curve
                const eased = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.round(b.value * eased);
                const heightPercent = (b.value / maxVal) * 100 * eased;

                return (
                  <div
                    key={b.label || i}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      height: "100%",
                      width: isLandscape ? 120 : 90,
                    }}
                  >
                    {/* Value label on top of bar with tabular-nums */}
                    <div
                      style={{
                        fontFamily: "monospace",
                        fontVariantNumeric: "tabular-nums",
                        fontWeight: 900,
                        fontSize: 15,
                        color: b.color || "#38bdf8",
                        marginBottom: 8,
                        opacity: progress > 0.1 ? 1 : 0,
                      }}
                    >
                      {currentVal.toLocaleString()} {b.unit || ""}
                    </div>

                    {/* Animated Growing Bar */}
                    <div
                      style={{
                        width: isLandscape ? 60 : 45,
                        height: `${Math.max(4, heightPercent)}%`,
                        background: `linear-gradient(180deg, ${b.color || "#38bdf8"} 0%, rgba(30, 41, 59, 0.6) 100%)`,
                        borderRadius: "10px 10px 0 0",
                        boxShadow: `0 0 20px ${(b.color || "#38bdf8")}44`,
                        border: `1.5px solid ${b.color || "#38bdf8"}`,
                        borderBottom: "none",
                        transformOrigin: "bottom",
                      }}
                    />

                    {/* Bar Label below baseline */}
                    <div
                      style={{
                        fontFamily: "'Hind Siliguri', sans-serif",
                        fontWeight: 800,
                        fontSize: 15,
                        color: "#f1f5f9",
                        marginTop: 10,
                      }}
                    >
                      {b.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // 18. CHAT STORY MESSENGER (iArt text-message-video-skills: sequential bubbles & typing)
    // =========================================================================
    case "chat_story_messenger": {
      const defaultMsgs = [
        { sender: "other", text: "দোস্ত, তোর AI মডেলটা রেডি?", time: "10:42 PM", status: "read" },
        { sender: "me", text: "হ্যাঁ দোস্ত! ৩ মাস খেটে বানিয়ে ফেললাম 🔥", time: "10:43 PM", status: "read" },
        { sender: "other", text: "দারুণ! জলদি লিংকটা পাঠা তো", time: "10:43 PM", status: "delivered" },
      ];
      const messages = prop.messengerMessages && prop.messengerMessages.length > 0 ? prop.messengerMessages : defaultMsgs;

      return (
        <div
          style={{
            position: "absolute",
            top: prop.top ?? (isLandscape ? 70 : 380),
            left: "50%",
            transform: "translateX(-50%)",
            width: prop.width ?? (isLandscape ? 680 : 860),
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {/* Smartphone Messenger Frame */}
          <div
            style={{
              backgroundColor: "#0b141a",
              border: "3px solid #1f2c34",
              borderRadius: 28,
              boxShadow: "0 25px 70px rgba(0,0,0,0.9)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                backgroundColor: "#202c33",
                padding: "14px 22px",
                display: "flex",
                alignItems: "center",
                gap: 14,
                borderBottom: "1px solid #2a3942",
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: "#00a884",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  color: "#ffffff",
                }}
              >
                👤
              </div>
              <div>
                <div style={{ color: "#e9edef", fontWeight: 800, fontSize: 17, fontFamily: "'Hind Siliguri', sans-serif" }}>
                  {prop.messengerTitle || "সাকিব (Software Engineer)"}
                </div>
                <div style={{ color: "#00a884", fontSize: 12, fontWeight: 700 }}>online</div>
              </div>
            </div>

            {/* Chat Body */}
            <div
              style={{
                padding: "20px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                minHeight: 280,
                backgroundColor: "#0b141a",
              }}
            >
              {messages.map((m, i) => {
                const isMe = m.sender === "me";
                const msgStartFrame = (m as any).startFrame !== undefined ? (m as any).startFrame : ((m as any).atSecond !== undefined ? Math.round((m as any).atSecond * 30) : i * 22);
                const isVisible = frame >= msgStartFrame;
                if (!isVisible) return null;

                const popProgress = Math.min(1, (frame - msgStartFrame) / 8);
                const popScale = 0.85 + 0.15 * popProgress;

                return (
                  <div
                    key={i}
                    style={{
                      alignSelf: isMe ? "flex-end" : "flex-start",
                      maxWidth: "75%",
                      transform: `scale(${popScale})`,
                      transformOrigin: isMe ? "bottom right" : "bottom left",
                      backgroundColor: isMe ? "#005c4b" : "#202c33",
                      borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                      padding: "12px 18px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Hind Siliguri', sans-serif",
                        fontSize: 16,
                        color: "#e9edef",
                        lineHeight: 1.4,
                      }}
                    >
                      {m.text}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 6,
                        marginTop: 4,
                        fontSize: 11,
                        color: "rgba(255,255,255,0.5)",
                      }}
                    >
                      <span>{m.time || "Just now"}</span>
                      {isMe && <span style={{ color: "#53bdeb" }}>✓✓</span>}
                    </div>
                  </div>
                );
              })}

              {/* Bouncing 3-Dot Typing Indicator */}
              {(prop.isTyping || (frame >= 50 && frame <= 85)) && (
                <div
                  style={{
                    alignSelf: "flex-start",
                    backgroundColor: "#202c33",
                    borderRadius: "18px 18px 18px 4px",
                    padding: "10px 16px",
                    display: "flex",
                    gap: 6,
                    alignItems: "center",
                    width: 50,
                  }}
                >
                  {[0, 1, 2].map((dot) => {
                    const bounce = Math.sin((frame * 0.3) + dot * 1.2) * 4;
                    return (
                      <div
                        key={dot}
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          backgroundColor: "#8696a0",
                          transform: `translateY(${bounce}px)`,
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    default:
      if (process.env.NODE_ENV === "production") return null;
      return (
        <div style={{ background: "#7F1D1D", color: "#FECACA", border: "3px solid #EF4444", borderRadius: 12, padding: "16px 24px", fontWeight: 900, fontSize: 28 }}>
          UNKNOWN PROP: {String((prop as any)?.type ?? "undefined")}
        </div>
      );
  }
};
