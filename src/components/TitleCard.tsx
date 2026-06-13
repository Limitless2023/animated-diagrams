// ============================================================
// TitleCard — 终端风标题卡 (打字机 + 光标 + riseIn 副标题)
// ============================================================
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useTheme } from "../ThemeContext";
import { textGlow } from "../themes";
import { riseIn } from "../animation/primitives";

interface TitleCardProps {
  title: string;
  subtitle?: string;
  startFrame?: number;
  charsPerFrame?: number; // 打字速度
}

export const TitleCard: React.FC<TitleCardProps> = ({
  title,
  subtitle,
  startFrame = 0,
  charsPerFrame = 0.6,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  // 打字机: 已显示的字符数
  const shown = Math.max(0, Math.floor((frame - startFrame) * charsPerFrame));
  const typed = title.slice(0, shown);
  const typing = shown < title.length;
  const cursorOn = Math.floor(frame / 8) % 2 === 0; // 闪烁光标

  // 副标题在标题打完后 riseIn
  const subStart = startFrame + Math.ceil(title.length / charsPerFrame) + 6;
  const sub = riseIn(frame, subStart, { distance: 18, duration: 20 });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <div
        style={{
          color: theme.phosphorBright,
          fontFamily: theme.fontMono,
          fontSize: 56,
          fontWeight: 700,
          letterSpacing: 1,
          textShadow: textGlow(theme.phosphor, 14),
        }}
      >
        {typed}
        <span
          style={{
            opacity: typing || cursorOn ? 1 : 0,
            color: theme.phosphor,
          }}
        >
          ▋
        </span>
      </div>

      {subtitle && (
        <div
          style={{
            opacity: sub.opacity,
            transform: sub.transform,
            color: theme.phosphor,
            fontFamily: theme.fontMono,
            fontSize: 24,
            letterSpacing: 0.5,
            textShadow: textGlow(theme.phosphorDim, 8),
          }}
        >
          {subtitle}
        </div>
      )}
    </AbsoluteFill>
  );
};

// 标题卡建议时长 (帧): 打字 + 副标题 + 停留
export function titleCardDuration(title: string, charsPerFrame = 0.6, hold = 30): number {
  return Math.ceil(title.length / charsPerFrame) + 26 + hold;
}
