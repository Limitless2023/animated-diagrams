// ============================================================
// DiagramBoard — 把 Mermaid 文本变成有动画的图
// ------------------------------------------------------------
// 时序编排:
//   1. 节点按 revealOrder 依次 riseIn 入场 (stagger)
//   2. 连线在两端节点出现后描边显现
//   3. 可选 trace: 一个发光点沿路径移动并点亮途经节点
// 自动缩放居中以适配画布尺寸。
// ============================================================
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useTheme } from "../ThemeContext";
import { glow } from "../themes";
import { parseMermaid } from "./parseMermaid";
import { layoutGraph } from "./layout";
import { Node } from "./Node";
import { polylineLength, polylinePath, pointAt } from "./geometry";
import { drawProgress } from "../animation/primitives";

export interface TraceSpec {
  path: string[]; // 节点 id 序列
  startFrame: number;
  segDuration: number; // 每段移动帧数
}

interface DiagramBoardProps {
  source: string;
  startFrame?: number;
  stagger?: number;
  trace?: TraceSpec;
  accentNodes?: string[]; // 品牌色高亮的节点 id (LimiX 规则: 橙=LimiX在场)
  fitWidth: number;
  fitHeight: number;
}

export const DiagramBoard: React.FC<DiagramBoardProps> = ({
  source,
  startFrame = 12,
  stagger = 9,
  trace,
  accentNodes,
  fitWidth,
  fitHeight,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  const { layout, revealFrameByNode, scale, offsetX, offsetY, traceRuntime } = useMemo(() => {
    const graph = parseMermaid(source);
    const layout = layoutGraph(graph);

    // 每个节点的入场帧
    const revealFrameByNode = new Map<string, number>();
    layout.revealOrder.forEach((id, i) => {
      revealFrameByNode.set(id, startFrame + i * stagger);
    });

    // 适配缩放
    const scale = Math.min(
      (fitWidth * 0.86) / layout.width,
      (fitHeight * 0.82) / layout.height,
      1.2,
    );
    const offsetX = (fitWidth - layout.width * scale) / 2;
    const offsetY = (fitHeight - layout.height * scale) / 2;

    // trace 运行时: 每段对应的折线点 + 到达帧
    const traceRuntime =
      trace && trace.path.length >= 2
        ? trace.path.slice(0, -1).map((from, i) => {
            const to = trace.path[i + 1];
            const edge = layout.edges.find((e) => e.from === from && e.to === to);
            return {
              from,
              to,
              points: edge?.points ?? [],
              segStart: trace.startFrame + i * trace.segDuration,
              segEnd: trace.startFrame + (i + 1) * trace.segDuration,
            };
          })
        : [];

    return { layout, revealFrameByNode, scale, offsetX, offsetY, traceRuntime };
  }, [source, startFrame, stagger, trace, fitWidth, fitHeight]);

  // -- 节点点亮帧: trace 到达该节点时点亮 ----------------------
  const litFrameByNode = new Map<string, number>();
  if (trace) {
    trace.path.forEach((id, i) => {
      const f = trace.startFrame + i * trace.segDuration;
      if (!litFrameByNode.has(id)) litFrameByNode.set(id, f);
    });
  }

  // -- 当前 trace 点位置 --------------------------------------
  let dot: { x: number; y: number; opacity: number } | null = null;
  if (traceRuntime.length > 0) {
    const active = traceRuntime.find((s) => frame >= s.segStart && frame < s.segEnd);
    const last = traceRuntime[traceRuntime.length - 1];
    if (active && active.points.length > 0) {
      const t = interpolate(frame, [active.segStart, active.segEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      dot = { ...pointAt(active.points, t), opacity: 1 };
    } else if (frame >= last.segEnd && last.points.length > 0) {
      // 抵达终点后淡出
      const p = pointAt(last.points, 1);
      dot = {
        x: p.x,
        y: p.y,
        opacity: interpolate(frame, [last.segEnd, last.segEnd + 14], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      };
    }
  }

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: offsetX,
          top: offsetY,
          width: layout.width,
          height: layout.height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {/* -- 连线 + trace 点 (SVG 层) -- */}
        <svg
          width={layout.width}
          height={layout.height}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.edge} />
            </marker>
          </defs>

          {layout.edges.map((edge, i) => {
            const rf = Math.max(
              revealFrameByNode.get(edge.from) ?? 0,
              revealFrameByNode.get(edge.to) ?? 0,
            );
            const len = polylineLength(edge.points) || 1;
            const p = drawProgress(frame, rf + 6, { duration: 16 });
            return (
              <path
                key={i}
                d={polylinePath(edge.points)}
                fill="none"
                stroke={theme.edge}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd="url(#arrow)"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - p)}
                opacity={p > 0.02 ? 0.85 : 0}
                style={{ filter: glow(theme.phosphorDim, 4) }}
              />
            );
          })}

          {/* 连线标签 (Yes/No 等) */}
          {layout.edges.map((edge, i) => {
            if (!edge.label) return null;
            const rf = Math.max(
              revealFrameByNode.get(edge.from) ?? 0,
              revealFrameByNode.get(edge.to) ?? 0,
            );
            const op = drawProgress(frame, rf + 10, { duration: 12 });
            if (op <= 0.02) return null;
            const mid = pointAt(edge.points, 0.5);
            const w = edge.label.length * 9 + 12;
            return (
              <g key={`lbl-${i}`} opacity={op}>
                <rect
                  x={mid.x - w / 2}
                  y={mid.y - 13}
                  width={w}
                  height={22}
                  rx={4}
                  fill={theme.bg}
                  opacity={0.85}
                />
                <text
                  x={mid.x}
                  y={mid.y + 3}
                  textAnchor="middle"
                  fill={theme.phosphor}
                  fontFamily={theme.fontMono}
                  fontSize={theme.fontSizeSmall}
                  style={{ filter: glow(theme.phosphorDim, 3) }}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* trace 发光点 (品牌色 = LimiX 在场) */}
          {dot && (
            <g
              opacity={dot.opacity}
              style={{ filter: glow(theme.accentBright ?? theme.phosphorBright, 14) }}
            >
              <circle cx={dot.x} cy={dot.y} r={9} fill={theme.accentBright ?? theme.phosphorBright} />
              <circle
                cx={dot.x}
                cy={dot.y}
                r={16}
                fill="none"
                stroke={theme.accent}
                strokeWidth={2}
                opacity={0.55}
              />
            </g>
          )}
        </svg>

        {/* -- 节点层 -- */}
        {layout.nodes.map((node) => (
          <Node
            key={node.id}
            node={node}
            revealFrame={revealFrameByNode.get(node.id) ?? 0}
            litFrame={litFrameByNode.get(node.id) ?? Infinity}
            frame={frame}
            accent={accentNodes?.includes(node.id)}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
