// ============================================================
// CausalDecision — 因果决策: 从预测到行动 (高炉能耗 what-if)
// 不只预测, 还给"该调哪个参数、调多少、收益多少"
// ============================================================
import React from "react";
import { LimixScene } from "./LimixScene";
import type { TraceSpec } from "../../diagram/DiagramBoard";
import type { Cue } from "../../components/Captions";

const SOURCE = `
flowchart TD
  state([当前高炉状态]) --> whatif{What-if<br/>反事实推演}
  whatif --> p1[风温 +20C]
  whatif --> p2[焦比 -3%]
  whatif --> p3[料速 +5%]
  p1 --> sim[LimiX 批量反事实预测]
  p2 --> sim
  p3 --> sim
  sim --> best([最优干预<br/>能耗 -15 kg/t])
`;

const TRACE: TraceSpec = {
  path: ["state", "whatif", "p2", "sim", "best"],
  startFrame: 100,
  segDuration: 22,
};

const CUES: Cue[] = [
  { from: 8, to: 94, text: "不只预测 —— LimiX 做 what-if 反事实推演" },
  { from: 100, to: 152, text: "对每个工艺参数批量模拟反事实结果" },
  { from: 154, to: 214, text: "给出最优干预：调焦比 −3%，能耗 −15 kg/t" },
];

export const CausalDecision: React.FC = () => (
  <LimixScene
    title="因果决策：从预测到行动"
    subtitle="高炉能耗 what-if 寻优"
    source={SOURCE}
    accentNodes={["sim", "best"]}
    trace={TRACE}
    cues={CUES}
    startFrame={10}
    stagger={9}
    titleLen={90}
  />
);
