// ============================================================
// ApiSequence — 演示「时序图」能力
// 一次带鉴权的 API 请求: Client → API → Auth → DB
// ============================================================
import React from "react";
import { useVideoConfig } from "remotion";
import { CrtShader } from "../crt/CrtShader";
import { SequenceDiagram, type SeqActor, type SeqMessage } from "../diagram/SequenceDiagram";
import { TitleCard } from "../components/TitleCard";
import { Sequence } from "remotion";
import { ThemeProvider } from "../ThemeContext";
import { crtGreen } from "../themes";

const ACTORS: SeqActor[] = [
  { id: "client", label: "Client" },
  { id: "api", label: "API" },
  { id: "auth", label: "Auth" },
  { id: "db", label: "DB" },
];

const MESSAGES: SeqMessage[] = [
  { from: "client", to: "api", text: "GET /orders" },
  { from: "api", to: "auth", text: "verify token" },
  { from: "auth", to: "api", text: "ok", dashed: true },
  { from: "api", to: "db", text: "SELECT orders" },
  { from: "db", to: "api", text: "rows", dashed: true },
  { from: "api", to: "client", text: "200 JSON", dashed: true },
];

const TITLE_LEN = 78;

export const ApiSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThemeProvider theme={crtGreen}>
      <CrtShader>
        <Sequence durationInFrames={TITLE_LEN}>
          <TitleCard title="API Request Flow" subtitle="authenticated read path" startFrame={6} />
        </Sequence>

        <Sequence from={TITLE_LEN - 6}>
          <SequenceDiagram
            actors={ACTORS}
            messages={MESSAGES}
            startFrame={10}
            msgDuration={26}
            fitWidth={width}
            fitHeight={height}
          />
        </Sequence>
      </CrtShader>
    </ThemeProvider>
  );
};
