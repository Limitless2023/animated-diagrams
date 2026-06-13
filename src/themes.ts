// ============================================================
// 主题系统 — 多套调色板 (换肤改这里 / 加这里)
// ------------------------------------------------------------
// Palette 只放"颜色 + 字体"令牌；glow/textGlow 是纯函数，
// 全主题通用，单独导出。
// ============================================================

export interface Palette {
  name: string;

  // 画布
  bg: string;
  bgGlowInner: string;
  bgGlowOuter: string;

  // 磷光主色
  phosphor: string;
  phosphorDim: string;
  phosphorBright: string;
  accent: string;

  // 节点
  nodeFill: string;
  nodeFillLit: string;
  nodeStroke: string;
  nodeStrokeLit: string;
  edge: string;
  edgeLit: string;

  // 字体
  fontMono: string;
  fontSize: number;
  fontSizeSmall: number;
}

const MONO = '"SF Mono", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace';

// -- 经典 CRT 磷光绿 -----------------------------------------
export const crtGreen: Palette = {
  name: "crtGreen",
  bg: "#06100a",
  bgGlowInner: "#0c2014",
  bgGlowOuter: "#040a06",
  phosphor: "#7CFFB2",
  phosphorDim: "#3f8f63",
  phosphorBright: "#CFFFE0",
  accent: "#8BE36B",
  nodeFill: "rgba(20, 60, 38, 0.55)",
  nodeFillLit: "rgba(46, 120, 74, 0.85)",
  nodeStroke: "#4fae7a",
  nodeStrokeLit: "#9bffc6",
  edge: "#3f8f63",
  edgeLit: "#9bffc6",
  fontMono: MONO,
  fontSize: 22,
  fontSizeSmall: 16,
};

// -- 复古琥珀色 (老式 amber terminal) -------------------------
export const amber: Palette = {
  name: "amber",
  bg: "#140d04",
  bgGlowInner: "#2a1c08",
  bgGlowOuter: "#0a0602",
  phosphor: "#FFB454",
  phosphorDim: "#9c6a28",
  phosphorBright: "#FFE2B0",
  accent: "#FFCC66",
  nodeFill: "rgba(70, 44, 12, 0.55)",
  nodeFillLit: "rgba(130, 84, 26, 0.85)",
  nodeStroke: "#b07d34",
  nodeStrokeLit: "#ffd98a",
  edge: "#9c6a28",
  edgeLit: "#ffd98a",
  fontMono: MONO,
  fontSize: 22,
  fontSizeSmall: 16,
};

// -- 蓝图青 (blueprint / ice) --------------------------------
export const ice: Palette = {
  name: "ice",
  bg: "#040b14",
  bgGlowInner: "#0a1c30",
  bgGlowOuter: "#02060c",
  phosphor: "#7CC4FF",
  phosphorDim: "#3a6e9c",
  phosphorBright: "#D6ECFF",
  accent: "#66B2FF",
  nodeFill: "rgba(16, 44, 76, 0.55)",
  nodeFillLit: "rgba(30, 84, 140, 0.85)",
  nodeStroke: "#4a86bf",
  nodeStrokeLit: "#a8d6ff",
  edge: "#3a6e9c",
  edgeLit: "#a8d6ff",
  fontMono: MONO,
  fontSize: 22,
  fontSizeSmall: 16,
};

export const themes = { crtGreen, amber, ice } as const;
export type ThemeName = keyof typeof themes;

// -- 通用发光工具 (全主题共用) -------------------------------
export const glow = (color: string, blur = 8) => `drop-shadow(0 0 ${blur}px ${color})`;
export const textGlow = (color: string, blur = 8) => `0 0 ${blur}px ${color}`;
