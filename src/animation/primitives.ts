// ============================================================
// 动画原语 — 可复用的"入场动作"
// ------------------------------------------------------------
// 每个原语接收 (frame, startFrame, 选项) 返回可直接套到
// style 上的属性。这套命名就是和 Agent 的共享词汇:
//   riseIn      = 淡入 + 上移
//   fadeIn      = 纯淡入
//   popIn       = 缩放回弹
//   drawProgress= 0→1 进度 (给连线描边用)
// ============================================================

import { interpolate } from "remotion";
import { ease, type EaseName } from "./easings";

interface BaseOpts {
  duration?: number; // 帧
  easing?: EaseName;
}

// -- riseIn: 淡入同时从 distance 偏移处上移归位 ----------------
export function riseIn(
  frame: number,
  startFrame: number,
  opts: BaseOpts & { distance?: number } = {},
) {
  const { duration = 24, easing = "out", distance = 26 } = opts;
  const p = progress(frame, startFrame, duration, easing);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * distance}px)`,
  };
}

// -- riseInFast: 更快、位移更小的 riseIn (常用于密集元素) ------
export function riseInFast(frame: number, startFrame: number) {
  return riseIn(frame, startFrame, { duration: 16, distance: 18, easing: "out" });
}

// -- fadeIn ---------------------------------------------------
export function fadeIn(frame: number, startFrame: number, opts: BaseOpts = {}) {
  const { duration = 18, easing = "outSoft" } = opts;
  return { opacity: progress(frame, startFrame, duration, easing) };
}

// -- popIn: 从 0.8 缩放回弹到 1 -------------------------------
export function popIn(frame: number, startFrame: number, opts: BaseOpts = {}) {
  const { duration = 22, easing = "pop" } = opts;
  const p = progress(frame, startFrame, duration, easing);
  const scale = 0.8 + p * 0.2;
  return { opacity: Math.min(1, p * 1.4), transform: `scale(${scale})` };
}

// -- drawProgress: 给连线 stroke-dashoffset 用的 0→1 ----------
export function drawProgress(
  frame: number,
  startFrame: number,
  opts: BaseOpts = {},
): number {
  const { duration = 20, easing = "out" } = opts;
  return progress(frame, startFrame, duration, easing);
}

// -- 核心: 归一化进度 + 缓动 ----------------------------------
export function progress(
  frame: number,
  startFrame: number,
  duration: number,
  easing: EaseName = "out",
): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease[easing],
  });
}
