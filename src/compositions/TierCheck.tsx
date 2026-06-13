// ============================================================
// TierCheck — 复刻 Delba 推文里的"权限分级"动画图
// ------------------------------------------------------------
// 接收 theme prop → 同一张图可换肤 (见 Root 里的 amber 版本)
// ============================================================
import React from "react";
import { useVideoConfig } from "remotion";
import { CrtShader } from "../crt/CrtShader";
import { DiagramBoard, type TraceSpec } from "../diagram/DiagramBoard";
import { ThemeProvider } from "../ThemeContext";
import { crtGreen, type Palette } from "../themes";

// -- 输入: 大白话 → Mermaid (Claude 翻译的产物) --------------
const SOURCE = `
flowchart TD
  action[Action] --> t1
  action --> t2
  action --> t3
  t1[Tier 1<br/>read-only]
  t2[Tier 2<br/>in-project writes]
  t3[Tier 3<br/>everything else]
  t1 --> skip([Skips classifier])
  t2 --> skip
  t3 --> classifier{Classifier}
  classifier --> approve[Approve]
  classifier --> deny[Deny]
`;

// -- 事件: 一个 Tier3 动作被分类器拒绝的追踪路径 -------------
const TRACE: TraceSpec = {
  path: ["action", "t3", "classifier", "deny"],
  startFrame: 150,
  segDuration: 28,
};

export const TierCheck: React.FC<{ theme?: Palette }> = ({ theme = crtGreen }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThemeProvider theme={theme}>
      <CrtShader>
        <DiagramBoard
          source={SOURCE}
          startFrame={14}
          stagger={10}
          trace={TRACE}
          fitWidth={width}
          fitHeight={height}
        />
      </CrtShader>
    </ThemeProvider>
  );
};
