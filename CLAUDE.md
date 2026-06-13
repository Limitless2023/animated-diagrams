# 共享词汇表 — 和 Agent 协作做动画图表

> 这份文档是"人 ↔ Agent"的契约。当你用大白话描述需求时，Agent 按这里的词汇翻译成代码。
> 灵感来自 Delba 的工作流：先给模型一门它熟悉的输入语言（Mermaid），再用组件把"动画护栏"封装好。

## 1. 输入语言：Mermaid flowchart 子集

支持的语法（`src/diagram/parseMermaid.ts`）：

| 元素 | 写法 | 形状 |
|---|---|---|
| 矩形 | `id[文字]` | rect |
| 圆角 | `id(文字)` | round |
| 胶囊 | `id([文字])` | stadium |
| 圆形 | `id((文字))` | circle |
| 决策菱形 | `id{文字}` | diamond |
| 连线 | `a --> b` | 带箭头 |
| 带标签连线 | `a -->|标签| b` | |
| 换行 | 标签里写 `<br/>` | |

方向：`flowchart TD`（上→下）/ `graph LR`（左→右）/ `BT` / `RL`。

## 2. 动画动作词汇（`src/animation/primitives.ts`）

说这些词，Agent 就知道用哪个原语：

| 你说 | 含义 | 函数 |
|---|---|---|
| **rise in** | 淡入 + 从下方上移归位 | `riseIn` |
| **rise in fast** | 同上，更快、位移更小 | `riseInFast` |
| **fade in** | 纯淡入 | `fadeIn` |
| **pop in** | 缩放回弹"砰"一下 | `popIn` |
| **draw / 描边** | 连线 0→1 画出来 | `drawProgress` |

缓动词汇（`src/animation/easings.ts`）：`out`（快进柔出）/ `outSoft`（更克制）/ `inOut`（对称）/ `pop`（回弹）。

举例——"**让节点 rise in fast，连线在节点出现后描出来**" → 已是 `DiagramBoard` 默认行为。

## 3. 编排词汇（`DiagramBoard` props）

| 你说 | 参数 |
|---|---|
| 第几帧开始入场 | `startFrame` |
| 节点之间隔多久 | `stagger`（帧） |
| 加一个跟着路径跑、点亮节点的光点 | `trace: { path, startFrame, segDuration }` |

`trace.path` 是节点 id 序列，光点沿连线移动并**点亮途经节点**（变亮 + 加强辉光）。

## 4. 皮肤词汇（`src/themes.ts` + `ThemeContext`）

4 套调色板：`crtGreen` / `amber` / `ice` / `limix`(LimiX 品牌:深空蓝+信号青+签名橙)。在 composition 外层包：

```tsx
<ThemeProvider theme={limix}>
  <CrtShader> ... </CrtShader>
</ThemeProvider>
```

说"**换成琥珀色 / 蓝色 / LimiX 品牌**"→ 换 `theme` 入参；"**加一套品牌色**"→ 在 `themes.ts` 加一个 `Palette`；
"**关掉 CRT**"→ 不套 `<CrtShader>`。`CrtShader` 颜色自动跟随当前主题。

**品牌色高亮（accent，"橙=LimiX在场"）**：主题里设 `accent`/`accentBright`/`accentDim`；
给 `DiagramBoard` 传 `accentNodes={["limix","best"]}` → 这些节点 + trace 追踪点走品牌色（橙），其余走功能色（蓝）。
说"**把 XX 节点标成 LimiX 品牌色**"就是把它加进 `accentNodes`。
> LimiX 图集见 `src/compositions/limix/`（复用 `LimixScene` 骨架，一张图一个文件）。

## 5. 标题卡 & 字幕轨（`src/components/`）

| 你说 | 组件 |
|---|---|
| 开头来个打字机标题 | `<TitleCard title subtitle startFrame />` |
| 配旁白字幕 | `<Captions cues={[{from,to,text}]} />`（帧区间，自动淡入淡出） |

多场景用 Remotion `<Sequence from durationInFrames>` 串联（见 `AuthFlow.tsx`）。
注意：`<Sequence from={N}>` 内部 `useCurrentFrame` 会**从 0 重新计时**，所以里面的 trace / cues 帧都相对该 Sequence。

## 6. 时序图（`src/diagram/SequenceDiagram.tsx`）

结构化输入（非 Mermaid）：

```tsx
<SequenceDiagram
  actors={[{id,label}, ...]}
  messages={[{from, to, text, dashed?}, ...]}  // dashed=返回/响应消息
  startFrame msgDuration fitWidth fitHeight
/>
```

消息逐条出现，实线=请求、虚线=响应、`from===to`=自消息回环。见 `ApiSequence.tsx`。

## 7. 新增一张图的标准动作

1. 在 `src/compositions/` 新建 `XXX.tsx`：选主题 → 写 Mermaid `SOURCE`(+`TRACE`) 或 `SequenceDiagram` 入参。
2. 在 `src/Root.tsx` 加 `<Composition>`（设 `durationInFrames` ≥ 内容结束帧）。
3. `npm run dev` 预览；`npx remotion render <id> out/<id>.mp4` 导出。

> 时长换算：`durationInFrames = 秒数 × fps(30)`。
> flowchart trace 结束帧 ≈ `startFrame + (path.length-1)×segDuration + 14`；
> 时序图结束帧用 `sequenceDuration(messages.length, startFrame, msgDuration)`。
