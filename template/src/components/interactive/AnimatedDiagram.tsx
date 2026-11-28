import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  icon?: string;
  color?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface AnimatedDiagramConfig {
  title?: string;
  badge?: string;
  direction?: "horizontal" | "vertical";
  nodes: DiagramNode[];
  edges?: DiagramEdge[];
  accentColor?: string;
  position?: { top?: number; width?: number };
}

interface AnimatedDiagramProps {
  config?: AnimatedDiagramConfig;
}

/**
 * Ultra-lightweight declarative SVG diagram engine powered by @remotion/paths.
 * Renders flowcharts & architecture pipelines without heavy mermaid/elkjs bundles.
 */
export const AnimatedDiagram: React.FC<AnimatedDiagramProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!config || !config.nodes || config.nodes.length === 0) return null;

  const isLandscape = width > height;
  const dir = config.direction || (isLandscape ? "horizontal" : "vertical");
  const accent = config.accentColor || "#38BDF8";
  const cardW = config.position?.width ?? (isLandscape ? 1120 : 920);
  const topPos = config.position?.top ?? (isLandscape ? 140 : 410);

  const count = config.nodes.length;
  const svgW = dir === "horizontal" ? 960 : 760;
  const svgH = dir === "horizontal" ? 300 : Math.max(360, count * 160);

  const nodeW = dir === "horizontal" ? Math.min(220, Math.floor((svgW - 80) / count) - 36) : 520;
  const nodeH = dir === "horizontal" ? 130 : 104;

  // Compute deterministic coordinates per node
  const nodePositions = new Map<string, { x: number; y: number }>();
  config.nodes.forEach((n, idx) => {
    if (dir === "horizontal") {
      const spacing = (svgW - nodeW) / Math.max(1, count - 1);
      const x = count === 1 ? (svgW - nodeW) / 2 : idx * spacing;
      const y = (svgH - nodeH) / 2;
      nodePositions.set(n.id, { x, y });
    } else {
      const spacing = (svgH - nodeH - 40) / Math.max(1, count - 1);
      const x = (svgW - nodeW) / 2;
      const y = count === 1 ? (svgH - nodeH) / 2 : 20 + idx * spacing;
      nodePositions.set(n.id, { x, y });
    }
  });

  // Auto-chain sequential edges if omitted
  const edges: DiagramEdge[] =
    config.edges && config.edges.length > 0
      ? config.edges
      : config.nodes.slice(0, -1).map((n, idx) => ({
          from: n.id,
          to: config.nodes[idx + 1].id,
        }));

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: "50%",
        transform: `translateX(-50%) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        width: cardW,
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        border: `2px solid ${accent}44`,
        borderRadius: 28,
        padding: "24px 28px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
        zIndex: 33,
        fontFamily: "'Hind Siliguri', sans-serif",
        pointerEvents: "none",
      }}
    >
      {(config.badge || config.title) && (
        <div style={{ textAlign: "center", marginBottom: 12 }}>
          {config.badge && (
            <span
              style={{
                display: "inline-block",
                backgroundColor: `${accent}22`,
                border: `1.5px solid ${accent}`,
                color: accent,
                padding: "3px 14px",
                borderRadius: 999,
                fontSize: 16,
                fontWeight: 800,
                marginBottom: 6,
              }}
            >
              {config.badge}
            </span>
          )}
          {config.title && (
            <div style={{ color: "#F8FAFC", fontSize: 30, fontWeight: 900 }}>{config.title}</div>
          )}
        </div>
      )}

      <svg width="100%" height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: "block" }}>
        <defs>
          <marker id="diagArrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <polygon points="0,1 9,5 0,9" fill={accent} />
          </marker>
        </defs>

        {/* Animated Connector Edges */}
        {edges.map((edge, idx) => {
          const fromPos = nodePositions.get(edge.from);
          const toPos = nodePositions.get(edge.to);
          if (!fromPos || !toPos) return null;

          const startX = dir === "horizontal" ? fromPos.x + nodeW : fromPos.x + nodeW / 2;
          const startY = dir === "horizontal" ? fromPos.y + nodeH / 2 : fromPos.y + nodeH;
          const endX = dir === "horizontal" ? toPos.x : toPos.x + nodeW / 2;
          const endY = dir === "horizontal" ? toPos.y + nodeH / 2 : toPos.y;

          const d = `M ${startX} ${startY} L ${endX} ${endY}`;
          const startF = 10 + idx * 10;
          const prog = interpolate(frame, [startF, startF + 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const evo = evolvePath(prog, d);

          // Traveling data packet dot once edge completes
          const pulseT = ((frame - startF) % 45) / 45;
          const pktX = startX + (endX - startX) * pulseT;
          const pktY = startY + (endY - startY) * pulseT;

          return (
            <g key={`e-${idx}`}>
              <path
                d={d}
                stroke={accent}
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={edge.dashed ? "8 8" : evo.strokeDasharray}
                strokeDashoffset={edge.dashed ? 0 : evo.strokeDashoffset}
                markerEnd={prog > 0.85 ? "url(#diagArrow)" : undefined}
                opacity={edge.dashed ? prog : 1}
              />
              {prog >= 0.95 && (
                <circle cx={pktX} cy={pktY} r={5.5} fill="#22C55E" />
              )}
              {edge.label && prog > 0.5 && (
                <text
                  x={(startX + endX) / 2 + (dir === "vertical" ? 16 : 0)}
                  y={(startY + endY) / 2 - (dir === "horizontal" ? 12 : 0)}
                  textAnchor={dir === "horizontal" ? "middle" : "start"}
                  fill="#94A3B8"
                  fontSize="16"
                  fontWeight="700"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Progressive Nodes */}
        {config.nodes.map((node, idx) => {
          const pos = nodePositions.get(node.id);
          if (!pos) return null;

          const nColor = node.color || accent;
          const nodeSpring = spring({
            frame: Math.max(0, frame - idx * 7),
            fps,
            config: { damping: 13, stiffness: 140 },
          });

          return (
            <g
              key={node.id}
              transform={`translate(${pos.x + nodeW / 2}, ${pos.y + nodeH / 2}) scale(${nodeSpring}) translate(${-nodeW / 2}, ${-nodeH / 2})`}
              opacity={nodeSpring}
            >
              <rect
                x={0}
                y={0}
                width={nodeW}
                height={nodeH}
                rx={20}
                fill="#1E293B"
                stroke={nColor}
                strokeWidth={3}
              />
              <text
                x={nodeW / 2}
                y={node.sublabel ? nodeH / 2 - 8 : nodeH / 2 + 8}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={dir === "horizontal" ? 21 : 25}
                fontWeight="800"
              >
                {node.icon ? `${node.icon} ` : ""}
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={nodeW / 2}
                  y={nodeH / 2 + 22}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize={dir === "horizontal" ? 15 : 18}
                  fontWeight="600"
                >
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
