// ============================================================
// LimixScene — LimiX 图集复用骨架
// ------------------------------------------------------------
// 统一: limix 主题 + CRT + 标题卡场景 + 图场景(可带 trace/accent/字幕)
// 每个具体场景只需提供 source / accentNodes / trace / cues。
// ============================================================
import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { CrtShader } from "../../crt/CrtShader";
import { DiagramBoard, type TraceSpec } from "../../diagram/DiagramBoard";
import { TitleCard } from "../../components/TitleCard";
import { Captions, type Cue } from "../../components/Captions";
import { ThemeProvider } from "../../ThemeContext";
import { limix } from "../../themes";

export interface LimixSceneProps {
  title: string;
  subtitle?: string;
  source: string;
  accentNodes?: string[];
  trace?: TraceSpec;
  cues?: Cue[];
  startFrame?: number;
  stagger?: number;
  titleLen?: number;
}

export const LimixScene: React.FC<LimixSceneProps> = ({
  title,
  subtitle,
  source,
  accentNodes,
  trace,
  cues,
  startFrame = 10,
  stagger = 9,
  titleLen = 84,
}) => {
  const { width, height } = useVideoConfig();
  const reserve = cues ? 96 : 0; // 给字幕轨留底部空间
  return (
    <ThemeProvider theme={limix}>
      <CrtShader>
        <Sequence durationInFrames={titleLen}>
          <TitleCard title={title} subtitle={subtitle} startFrame={6} />
        </Sequence>

        <Sequence from={titleLen - 6}>
          <DiagramBoard
            source={source}
            startFrame={startFrame}
            stagger={stagger}
            trace={trace}
            accentNodes={accentNodes}
            fitWidth={width}
            fitHeight={height - reserve}
          />
          {cues && <Captions cues={cues} />}
        </Sequence>
      </CrtShader>
    </ThemeProvider>
  );
};
