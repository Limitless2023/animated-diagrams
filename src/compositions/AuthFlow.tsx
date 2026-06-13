// ============================================================
// AuthFlow — 演示「新图 + 标题卡 + 字幕轨 + 换肤(ice)」
// ------------------------------------------------------------
// 场景1: 标题卡  场景2: 登录鉴权流程图 (带追踪 + 旁白字幕)
// ============================================================
import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { CrtShader } from "../crt/CrtShader";
import { DiagramBoard, type TraceSpec } from "../diagram/DiagramBoard";
import { TitleCard } from "../components/TitleCard";
import { Captions, type Cue } from "../components/Captions";
import { ThemeProvider } from "../ThemeContext";
import { ice } from "../themes";

const SOURCE = `
flowchart TD
  start([User submits login]) --> validate{Credentials valid?}
  validate -->|No| reject[Return 401]
  validate -->|Yes| token[Issue JWT]
  token --> cookie(Set httpOnly cookie)
  cookie --> access([Access granted])
`;

const TRACE: TraceSpec = {
  path: ["start", "validate", "token", "cookie", "access"],
  startFrame: 110,
  segDuration: 24,
};

// 字幕 (帧相对「场景2」开始)
const CUES: Cue[] = [
  { from: 10, to: 95, text: "用户提交登录 → 进入鉴权流程" },
  { from: 110, to: 150, text: "校验凭证是否有效" },
  { from: 150, to: 184, text: "有效 → 签发 JWT 访问令牌" },
  { from: 184, to: 230, text: "写入 httpOnly Cookie，授权完成" },
];

const TITLE_LEN = 84;

export const AuthFlow: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThemeProvider theme={ice}>
      <CrtShader>
        <Sequence durationInFrames={TITLE_LEN}>
          <TitleCard title="Login Auth Flow" subtitle="user → token → access" startFrame={6} />
        </Sequence>

        <Sequence from={TITLE_LEN - 6}>
          <DiagramBoard
            source={SOURCE}
            startFrame={10}
            stagger={14}
            trace={TRACE}
            fitWidth={width}
            fitHeight={height - 96} /* 底部留给字幕轨 */
          />
          <Captions cues={CUES} />
        </Sequence>
      </CrtShader>
    </ThemeProvider>
  );
};
