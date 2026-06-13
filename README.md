# Animated Diagrams

Mermaid 驱动的**动画图表引擎** — 复刻 [Delba 的 Claude Code + Remotion 工作流](https://x.com/delba_oliveira/status/2065461640401682689)。

用大白话描述 → Claude 翻译成 Mermaid → 引擎自动布局、逐个揭示节点/连线、沿路径跑发光追踪点，套一层 CRT 显像管滤镜导出视频。支持**多套皮肤**、**标题卡**、**旁白字幕轨**、**时序图**。

## 预览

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

`src/themes.ts` 里有 3 套调色板：`crtGreen` / `amber` / `ice`。在 composition 外层包 `<ThemeProvider theme={amber}>` 即可换肤；新增主题就在 `themes.ts` 里加一个 `Palette`。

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
