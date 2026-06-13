// ============================================================
// ValueFlow — LimiX 三段式价值流
// 需求挖掘 → LimiX 预测 → 可视化洞察 → 可执行决策
// ============================================================
import React from "react";
import { LimixScene } from "./LimixScene";
import type { TraceSpec } from "../../diagram/DiagramBoard";
import type { Cue } from "../../components/Captions";

const SOURCE = `
flowchart LR
  raw([模糊业务需求 + 一份数据]) --> mine[需求挖掘<br/>AI 读懂业务]
  mine --> predict[LimiX 预测<br/>免训练 一次推理]
  predict --> insight[可视化洞察<br/>驱动因子 + 建议]
  insight --> act([可执行决策])
`;

const TRACE: TraceSpec = {
  path: ["raw", "mine", "predict", "insight", "act"],
  startFrame: 80,
  segDuration: 24,
};

const CUES: Cue[] = [
  { from: 8, to: 74, text: "输入：一句模糊业务需求 + 一份数据" },
  { from: 80, to: 126, text: "① 需求挖掘 —— AI 读懂业务，提炼预测任务" },
  { from: 128, to: 150, text: "② LimiX 预测 —— 免训练，一次推理" },
  { from: 152, to: 204, text: "③ 可视化洞察 —— 驱动因子 + 可执行建议" },
];

export const ValueFlow: React.FC = () => (
  <LimixScene
    title="LimiX 价值流"
    subtitle="需求挖掘 → 预测 → 洞察"
    source={SOURCE}
    accentNodes={["predict"]}
    trace={TRACE}
    cues={CUES}
    startFrame={10}
    stagger={12}
  />
);
