// ============================================================
// IndustryMap — LimiX 行业全景: 5 大行业 · 7 个真实场景
// 大终章: 中心 LimiX(橙) 辐射全行业落地 + 硬核指标
// ============================================================
import React from "react";
import { LimixScene } from "./LimixScene";
import type { Cue } from "../../components/Captions";

const SOURCE = `
flowchart TD
  limix((LimiX)) --> steel[钢铁]
  limix --> energy[能源电力]
  limix --> telecom[通讯电信]
  limix --> mfg[离散制造]
  limix --> fin[金融零售]
  steel --> s1([高炉能耗 -15 kg/t])
  steel --> s2([设备故障 91.7%])
  energy --> e1([电价预测 R2 0.925])
  energy --> e2([燃气销量 MAPE 2.2%])
  telecom --> t1([换机预测 89.0%])
  mfg --> mf1([工艺水分 R2 0.766])
  fin --> f1([增量发券 ROI 3.45x])
`;

const CUES: Cue[] = [
  { from: 8, to: 120, text: "钢铁 · 能源 · 电信 · 制造 · 金融 —— 一个模型，全行业落地" },
];

export const IndustryMap: React.FC = () => (
  <LimixScene
    title="LimiX 行业全景"
    subtitle="5 大行业 · 7 个真实场景"
    source={SOURCE}
    accentNodes={["limix"]}
    cues={CUES}
    startFrame={8}
    stagger={6}
    titleLen={84}
  />
);
