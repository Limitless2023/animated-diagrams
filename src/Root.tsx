// ============================================================
// Compositions 注册表
// ------------------------------------------------------------
// [引擎演示]
//   TierCheck / TierCheckAmber / AuthFlow / ApiSequence
// [LimiX 宇宙第一图集] (limix 主题: 蓝执行 + 橙=LimiX在场)
//   OldWayVsLimiX  传统 AutoML(数周) vs LimiX(数秒)
//   ValueFlow      三段式价值流: 需求挖掘→预测→洞察
//   OneModelEveryTask  一个模型通吃 分类/回归/时序/缺失/因果
//   CausalDecision 因果决策: 高炉能耗 what-if 寻优
//   IndustryMap    行业全景: 5 大行业 · 7 个真实场景
// ============================================================
import React from "react";
import { Composition } from "remotion";
import { TierCheck } from "./compositions/TierCheck";
import { AuthFlow } from "./compositions/AuthFlow";
import { ApiSequence } from "./compositions/ApiSequence";
import { amber } from "./themes";

import { OldWayVsLimiX } from "./compositions/limix/OldWayVsLimiX";
import { ValueFlow } from "./compositions/limix/ValueFlow";
import { OneModelEveryTask } from "./compositions/limix/OneModelEveryTask";
import { CausalDecision } from "./compositions/limix/CausalDecision";
import { IndustryMap } from "./compositions/limix/IndustryMap";

// amber 换肤版: 复用 TierCheck, 仅换主题 (用 wrapper 避免传递不可序列化的 props)
const TierCheckAmber: React.FC = () => <TierCheck theme={amber} />;

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ===== 引擎演示 ===== */}
      <Composition id="TierCheck" component={TierCheck} durationInFrames={300} fps={FPS} width={1280} height={720} />
      <Composition id="TierCheckAmber" component={TierCheckAmber} durationInFrames={300} fps={FPS} width={1280} height={720} />
      <Composition id="AuthFlow" component={AuthFlow} durationInFrames={320} fps={FPS} width={1280} height={720} />
      <Composition id="ApiSequence" component={ApiSequence} durationInFrames={300} fps={FPS} width={1280} height={720} />

      {/* ===== LimiX 宇宙第一图集 ===== */}
      <Composition id="OldWayVsLimiX" component={OldWayVsLimiX} durationInFrames={280} fps={FPS} width={1280} height={720} />
      <Composition id="ValueFlow" component={ValueFlow} durationInFrames={300} fps={FPS} width={1280} height={720} />
      <Composition id="OneModelEveryTask" component={OneModelEveryTask} durationInFrames={280} fps={FPS} width={1920} height={1080} />
      <Composition id="CausalDecision" component={CausalDecision} durationInFrames={320} fps={FPS} width={1920} height={1080} />
      <Composition id="IndustryMap" component={IndustryMap} durationInFrames={230} fps={FPS} width={1920} height={1080} />
    </>
  );
};
