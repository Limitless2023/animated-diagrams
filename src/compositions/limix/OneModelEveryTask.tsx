// ============================================================
// OneModelEveryTask — 一个模型, 通吃所有表格任务
// 中心 LimiX(橙) 放射出 分类/回归/时序/缺失/因果 + 真实指标
// ============================================================
import React from "react";
import { LimixScene } from "./LimixScene";
import type { TraceSpec } from "../../diagram/DiagramBoard";
import type { Cue } from "../../components/Captions";

const SOURCE = `
flowchart TD
  limix((LimiX<br/>单一基础模型)) --> cls[分类]
  limix --> reg[回归]
  limix --> ts[时序]
  limix --> impute[缺失填补]
  limix --> causal[因果决策]
  cls --> m1([设备故障 Acc 91.7%])
  reg --> m2([电价预测 R2 0.925])
  ts --> m3([燃气销量 MAPE 2.2%])
  impute --> m4([自动处理缺失值])
  causal --> m5([增量发券 ROI 3.45x])
`;

const TRACE: TraceSpec = {
  path: ["limix", "causal", "m5"],
  startFrame: 96,
  segDuration: 26,
};

const CUES: Cue[] = [
  { from: 8, to: 90, text: "同一个模型，覆盖 分类 / 回归 / 时序 / 缺失 / 因果" },
  { from: 96, to: 168, text: "最独特的一步：因果决策 —— 增量发券 ROI 3.45×" },
];

export const OneModelEveryTask: React.FC = () => (
  <LimixScene
    title="One Model, Every Task"
    subtitle="一个模型，通吃所有表格任务"
    source={SOURCE}
    accentNodes={["limix"]}
    trace={TRACE}
    cues={CUES}
    startFrame={8}
    stagger={7}
    titleLen={90}
  />
);
