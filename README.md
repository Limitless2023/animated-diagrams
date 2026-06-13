# Animated Diagrams

Mermaid 驱动的**动画图表引擎** — 复刻 [Delba 的 Claude Code + Remotion 工作流](https://x.com/delba_oliveira/status/2065461640401682689)。

用大白话描述 → Claude 翻译成 Mermaid → 引擎自动布局、逐个揭示节点/连线、沿路径跑发光追踪点，套一层 CRT 显像管滤镜导出视频。支持**多套皮肤**、**标题卡**、**旁白字幕轨**、**时序图**。

## ⭐ LimiX 宇宙第一图集

为 [稳准智能 LimiX](https://stable-ai.cn)（表格数据基础模型）量身打造的一组动画图集。
采用 **limix 主题**（深空蓝 #0A1430 + 信号青 #00B4E6），并落地品牌核心规则 **「橙 #FF6B35 = LimiX 在场」**——
所有代表 LimiX 自身的节点与追踪点都是签名橙，其余系统元素是功能蓝。

| ① OldWayVsLimiX · 数周 vs 数秒 | ② ValueFlow · 三段式价值流 |
|---|---|
| ![old-vs-limix](docs/limix/old-vs-limix.png) | ![value-flow](docs/limix/value-flow.png) |
| **③ OneModelEveryTask · 一个模型通吃** | **④ CausalDecision · 从预测到行动** |
| ![one-model](docs/limix/one-model.png) | ![causal](docs/limix/causal-decision.png) |
| **⑤ IndustryMap · 5 行业 7 场景** | |
| ![industry](docs/limix/industry-map.png) | |

```bash
npx remotion render OldWayVsLimiX out/old-vs-limix.mp4
npx remotion render OneModelEveryTask out/one-model.mp4   # 1920x1080
```

> 指标取自 `stable-ai/05-演示产品`（真实 LimiX API 跑通）：设备故障 Acc 91.7% · 电价 R² 0.925 · 燃气 MAPE 2.2% · 换机 89.0% · 工艺 R² 0.766 · 高炉 −15 kg/t · 发券 ROI 3.45×。

## 引擎演示预览

| TierCheck (CRT 绿) | TierCheckAmber (琥珀换肤) |
|---|---|
| ![tier-check](docs/tier-check.png) | ![amber](docs/tier-check-amber.png) |
| **AuthFlow (ice 蓝 + 标题卡 + 字幕)** | **ApiSequence (时序图)** |
| ![auth](docs/auth-flow.png) | ![seq](docs/api-sequence.png) |

## 快速开始

```bash
npm install
npm run dev                      # Remotion Studio 实时预览
npm run render                   # 导出 out/tier-check.mp4 (TierCheck)
npx remotion render AuthFlow out/auth.mp4   # 导出任意 composition
npm run still                    # 导出单帧 PNG 快速验证
```

> 首次渲染需要 headless Chrome。`remotion.config.ts` 会**自动复用本机已安装的 Playwright Chrome**，没有则回落到 Remotion 默认下载。

## Compositions

| ID | 说明 | 能力点 |
|---|---|---|
| `TierCheck` | 权限分级流程图 | flowchart + trace 追踪点 + CRT 绿 |
| `TierCheckAmber` | 同图换肤 | **主题系统**（amber） |
| `AuthFlow` | 登录鉴权流程 | **新图** + **标题卡** + **字幕轨** + ice 蓝 |
| `ApiSequence` | 带鉴权的 API 请求 | **时序图** + 标题卡 |
| `OldWayVsLimiX` | 传统 AutoML vs LimiX | limix 主题 + accent 品牌色对比 |
| `ValueFlow` | LimiX 三段式价值流 | trace + 字幕 + 橙=LimiX在场 |
| `OneModelEveryTask` | 一个模型通吃 5 类任务 | 放射布局 + 真实指标 (1080p) |
| `CausalDecision` | 高炉能耗 what-if 寻优 | 因果干预 + trace (1080p) |
| `IndustryMap` | 5 行业 7 场景全景 | 大终章 (1080p) |

## 架构

```
src/
  diagram/
    parseMermaid.ts     Mermaid 子集 → 图结构
    layout.ts           dagre 自动分层布局
    geometry.ts         折线长度 / 沿弧长取点
    Node.tsx            节点 (5 种形状 + 点亮态)
    DiagramBoard.tsx    flowchart 时序编排 + trace + 边标签
    SequenceDiagram.tsx 时序图渲染器 (actors / 生命线 / 消息)
  components/
    TitleCard.tsx       终端风标题卡 (打字机 + 光标)
    Captions.tsx        旁白字幕轨 (帧区间 + 淡入淡出)
  animation/
    easings.ts          缓动曲线词汇
    primitives.ts       riseIn / fadeIn / popIn / drawProgress
  crt/CrtShader.tsx     CRT 滤镜 (扫描线/暗角/闪烁/roll bar)
  themes.ts             调色板 (crtGreen / amber / ice) + glow 工具
  ThemeContext.tsx      <ThemeProvider> + useTheme()
  compositions/         一张图一个文件
  Root.tsx              Composition 注册
```

## 换肤

`src/themes.ts` 里有 4 套调色板：`crtGreen` / `amber` / `ice` / `limix`。在 composition 外层包 `<ThemeProvider theme={limix}>` 即可换肤；新增主题就在 `themes.ts` 里加一个 `Palette`。

**品牌色高亮（accent）**：主题可设 `accent` / `accentBright` / `accentDim`（trace 追踪点 + 高亮节点的颜色）。给 `DiagramBoard` 传 `accentNodes={["limix", ...]}` 即可让指定节点走品牌色——这就是 LimiX「橙=LimiX在场」规则的实现。

## 怎么加新图 / 和 Agent 协作

见 [`CLAUDE.md`](./CLAUDE.md) —— 那是和 Agent 的"共享词汇表"。

## 能力清单

- [x] flowchart：矩形 / 圆角 / 胶囊 / 圆 / 菱形 + 带标签连线（Yes/No）
- [x] 节点 riseIn、连线描边、trace 追踪点点亮节点
- [x] CRT 滤镜 + 多套皮肤（绿 / 琥珀 / 蓝）
- [x] 标题卡（打字机）+ 旁白字幕轨
- [x] 时序图（actors / 生命线 / 实线请求 + 虚线响应 / 自消息）
- [ ] 状态图 / ER 图
- [ ] 真·WebGL CRT shader（当前为 CSS 近似）
- [ ] Mermaid 序列图 DSL 解析（当前时序图为结构化输入）

---

灵感来源：[@delba_oliveira](https://x.com/delba_oliveira/status/2065461640401682689) · 由 Claude Code / Craft Agent 构建
