// ============================================================
// SequenceDiagram — 时序图渲染器 (结构化输入)
// ------------------------------------------------------------
// actors 横排 + 生命线下垂; messages 逐条出现, 箭头从发送方
// 画到接收方, 标签在线上方淡入。支持 dashed (返回消息) 与
// 自消息 (from===to 的自循环)。自动缩放居中。
// ============================================================
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useTheme } from "../ThemeContext";
import { glow, textGlow } from "../themes";
import { riseIn } from "../animation/primitives";

export interface SeqActor {
  id: string;
  label: string;
}
export interface SeqMessage {
  from: string;
  to: string;
  text: string;
  dashed?: boolean; // 返回/响应消息
}
interface SequenceDiagramProps {
  actors: SeqActor[];
  messages: SeqMessage[];
  startFrame?: number;
  msgDuration?: number; // 每条消息间隔帧
  fitWidth: number;
  fitHeight: number;
}

const ACTOR_H = 56;
const COL_GAP = 240;
const TOP_PAD = 24;
const ROW_H = 70;
const FIRST_ROW_OFFSET = 60;
const SIDE_PAD = 60;
const CHAR_W = 11;

export const SequenceDiagram: React.FC<SequenceDiagramProps> = ({
  actors,
  messages,
  startFrame = 12,
  msgDuration = 26,
  fitWidth,
  fitHeight,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  const geo = useMemo(() => {
    const actorBoxW = Math.max(
      120,
      ...actors.map((a) => a.label.length * CHAR_W + 36),
    );
    const xById = new Map<string, number>();
    actors.forEach((a, i) => xById.set(a.id, SIDE_PAD + actorBoxW / 2 + i * COL_GAP));

    const width = SIDE_PAD * 2 + actorBoxW + (actors.length - 1) * COL_GAP;
    const lifelineTop = TOP_PAD + ACTOR_H;
    const firstRowY = lifelineTop + FIRST_ROW_OFFSET;
    const height = firstRowY + messages.length * ROW_H + 40;

    const scale = Math.min((fitWidth * 0.9) / width, (fitHeight * 0.86) / height, 1.1);
    const offsetX = (fitWidth - width * scale) / 2;
    const offsetY = (fitHeight - height * scale) / 2;

    return { actorBoxW, xById, width, height, lifelineTop, firstRowY, scale, offsetX, offsetY };
  }, [actors, messages, fitWidth, fitHeight]);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: geo.offsetX,
          top: geo.offsetY,
          width: geo.width,
          height: geo.height,
          transform: `scale(${geo.scale})`,
          transformOrigin: "top left",
        }}
      >
        <svg
          width={geo.width}
          height={geo.height}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <defs>
            <marker
              id="seq-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.phosphor} />
            </marker>
          </defs>

          {/* 生命线 */}
          {actors.map((a) => {
            const x = geo.xById.get(a.id)!;
            const p = interpolate(frame, [startFrame, startFrame + 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <line
                key={a.id}
                x1={x}
                y1={geo.lifelineTop}
                x2={x}
                y2={geo.lifelineTop + (geo.height - geo.lifelineTop) * p}
                stroke={theme.phosphorDim}
                strokeWidth={1.5}
                strokeDasharray="5 6"
                opacity={0.6}
              />
            );
          })}

          {/* 消息箭头 */}
          {messages.map((m, i) => {
            const mStart = startFrame + 18 + i * msgDuration;
            const x1 = geo.xById.get(m.from)!;
            const x2 = geo.xById.get(m.to)!;
            const y = geo.firstRowY + i * ROW_H;
            const draw = interpolate(frame, [mStart, mStart + msgDuration * 0.6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            if (draw <= 0) return null;

            // 自消息: 画一个向右的小回环
            if (m.from === m.to) {
              const w = 46;
              const len = w * 2 + 26;
              const path = `M ${x1} ${y} h ${w} v 26 h ${-w}`;
              return (
                <path
                  key={i}
                  d={path}
                  fill="none"
                  stroke={theme.phosphor}
                  strokeWidth={2}
                  markerEnd="url(#seq-arrow)"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - draw)}
                  style={{ filter: glow(theme.phosphorDim, 3) }}
                />
              );
            }

            const len = Math.abs(x2 - x1);
            const curX = x1 + (x2 - x1) * draw;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={curX}
                y2={y}
                stroke={theme.phosphor}
                strokeWidth={2}
                strokeDasharray={m.dashed ? "7 5" : undefined}
                markerEnd={draw > 0.98 ? "url(#seq-arrow)" : undefined}
                style={{ filter: glow(theme.phosphorDim, 3) }}
              />
            );
          })}
        </svg>

        {/* actor 方框 */}
        {actors.map((a) => {
          const x = geo.xById.get(a.id)!;
          const r = riseIn(frame, startFrame, { distance: 16, duration: 18 });
          return (
            <div
              key={a.id}
              style={{
                position: "absolute",
                left: x - geo.actorBoxW / 2,
                top: TOP_PAD,
                width: geo.actorBoxW,
                height: ACTOR_H,
                opacity: r.opacity,
                transform: r.transform,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: theme.nodeFill,
                border: `2.5px solid ${theme.nodeStroke}`,
                borderRadius: 6,
                color: theme.phosphor,
                fontFamily: theme.fontMono,
                fontSize: theme.fontSize,
                textShadow: textGlow(theme.phosphor, 5),
                filter: glow(theme.phosphorDim, 6),
              }}
            >
              {a.label}
            </div>
          );
        })}

        {/* 消息标签 */}
        {messages.map((m, i) => {
          const mStart = startFrame + 18 + i * msgDuration;
          const x1 = geo.xById.get(m.from)!;
          const x2 = geo.xById.get(m.to)!;
          const y = geo.firstRowY + i * ROW_H;
          const op = interpolate(frame, [mStart, mStart + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (op <= 0) return null;
          const cx = m.from === m.to ? x1 + 60 : (x1 + x2) / 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cx,
                top: y - 26,
                transform: "translateX(-50%)",
                opacity: op,
                color: theme.phosphorBright,
                fontFamily: theme.fontMono,
                fontSize: theme.fontSizeSmall,
                whiteSpace: "nowrap",
                textShadow: textGlow(theme.phosphor, 5),
              }}
            >
              {m.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 时序图建议时长 (帧)
export function sequenceDuration(messageCount: number, startFrame = 12, msgDuration = 26): number {
  return startFrame + 18 + messageCount * msgDuration + 30;
}
