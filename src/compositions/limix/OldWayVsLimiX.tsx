// ============================================================
// OldWayVsLimiX — 传统 AutoML(数周) vs LimiX(数秒)
// 开场对比, 一眼看出 LimiX 的价值
// ============================================================
import React from "react";
import { LimixScene } from "./LimixScene";
import type { TraceSpec } from "../../diagram/DiagramBoard";
import type { Cue } from "../../components/Captions";

const SOURCE = `
flowchart LR
  data([一份表格数据]) --> old[传统 AutoML]
  old --> o1[数据清洗]
  o1 --> o2[特征工程]
  o2 --> o3[模型选择]
  o3 --> o4[训练 + 调参]
  o4 --> oRes[结果<br/>数天 ~ 数周]
  data --> limix[LimiX 基础模型]
  limix --> lRes[结果<br/>2-3 秒]
`;

const TRACE: TraceSpec = {
  path: ["data", "limix", "lRes"],
  startFrame: 104,
  segDuration: 26,
};

const CUES: Cue[] = [
  { from: 8, to: 96, text: "传统 AutoML：清洗 → 特征 → 选模 → 训练调参，要数天到数周" },
  { from: 104, to: 176, text: "LimiX：上传表格，一次推理直接出结果 —— 2~3 秒" },
];

export const OldWayVsLimiX: React.FC = () => (
  <LimixScene
    title="Old Way  vs  LimiX"
    subtitle="从数周到数秒"
    source={SOURCE}
    accentNodes={["limix", "lRes"]}
    trace={TRACE}
    cues={CUES}
    startFrame={10}
    stagger={9}
  />
);
