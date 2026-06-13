// ============================================================
// 缓动曲线词汇表 — 给动画起"人话"名字
// ============================================================
import { Easing } from "remotion";

export const ease = {
  // 标准入场: 起步快、尾部柔和减速 (类 ease-out-expo)
  out: Easing.bezier(0.16, 1, 0.3, 1),
  // 更克制的 out
  outSoft: Easing.bezier(0.22, 1, 0.36, 1),
  // 进出对称
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  // 带一点回弹的"砰"入场
  pop: Easing.bezier(0.34, 1.56, 0.64, 1),
  linear: Easing.linear,
} as const;

export type EaseName = keyof typeof ease;
