// ============================================================
// Captions — 旁白字幕轨 (按帧区间显示, 带淡入淡出)
// ============================================================
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useTheme } from "../ThemeContext";
import { textGlow } from "../themes";

export interface Cue {
  from: number; // 起始帧
  to: number; // 结束帧
  text: string;
}

const FADE = 8; // 淡入淡出帧数

export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  const active = cues.find((c) => frame >= c.from - FADE && frame <= c.to + FADE);
  if (!active) return null;

  const opacity = interpolate(
    frame,
    [active.from - FADE, active.from, active.to, active.to + FADE],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 48 }}>
      <div
        style={{
          opacity,
          maxWidth: "78%",
          textAlign: "center",
          color: theme.phosphorBright,
          fontFamily: theme.fontMono,
          fontSize: theme.fontSizeSmall + 4,
          lineHeight: 1.4,
          padding: "10px 20px",
          background: "rgba(0,0,0,0.45)",
          border: `1px solid ${theme.phosphorDim}`,
          borderRadius: 8,
          textShadow: textGlow(theme.phosphor, 6),
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};
