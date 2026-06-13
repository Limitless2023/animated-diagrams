// ============================================================
// Compositions 注册表
// ------------------------------------------------------------
// TierCheck       权限分级图 (CRT 绿)
// TierCheckAmber  同一张图换肤 (amber) — 演示主题系统
// AuthFlow        登录鉴权流程图 + 标题卡 + 字幕 (ice 蓝)
// ApiSequence     时序图 (标题卡 + Client/API/Auth/DB)
// ============================================================
import React from "react";
import { Composition } from "remotion";
import { TierCheck } from "./compositions/TierCheck";
import { AuthFlow } from "./compositions/AuthFlow";
import { ApiSequence } from "./compositions/ApiSequence";
import { amber } from "./themes";

// amber 换肤版: 复用 TierCheck, 仅换主题 (用 wrapper 避免传递不可序列化的 props)
const TierCheckAmber: React.FC = () => <TierCheck theme={amber} />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TierCheck"
        component={TierCheck}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="TierCheckAmber"
        component={TierCheckAmber}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="AuthFlow"
        component={AuthFlow}
        durationInFrames={320}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="ApiSequence"
        component={ApiSequence}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
