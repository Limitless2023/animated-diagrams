// ============================================================
// 单个节点渲染 — 按形状用 CSS/SVG 绘制 + riseIn 入场 + 点亮态
// ============================================================
import React from "react";
import { interpolate } from "remotion";
import { useTheme } from "../ThemeContext";
import { glow, textGlow } from "../themes";
import { riseIn } from "../animation/primitives";
import type { LaidOutNode } from "./types";

interface NodeProps {
  node: LaidOutNode;
  revealFrame: number;
  litFrame: number; // 被 trace 点亮的帧 (Infinity = 不点亮)
  frame: number;
  accent?: boolean; // 品牌色高亮 (LimiX 规则: 橙=LimiX在场)
}

export const Node: React.FC<NodeProps> = ({ node, revealFrame, litFrame, frame, accent = false }) => {
  const theme = useTheme();
  const { opacity, transform } = riseIn(frame, revealFrame, { distance: 24, duration: 22 });

  // 点亮强度 0→1 (12 帧渐变); litFrame=Infinity 表示永不点亮
  const lit = Number.isFinite(litFrame)
    ? interpolate(frame, [litFrame, litFrame + 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // 品牌色族 (accent) 或常规磷光色族
  const accentMain = theme.accent;
  const accentB = theme.accentBright ?? theme.accent;
  const accentD = theme.accentDim ?? theme.accent;

  const stroke = accent
    ? mix(accentMain, accentB, lit)
    : mix(theme.nodeStroke, theme.nodeStrokeLit, lit);
  const fill = accent
    ? rgbaOf(accentMain, 0.18 + lit * 0.24)
    : mix2(theme.nodeFill, theme.nodeFillLit, lit);
  const textColor = accent
    ? mix(accentB, "#FFFFFF", lit * 0.5)
    : mix(theme.phosphor, theme.phosphorBright, lit);
  const glowColor = accent ? mix(accentD, accentB, 0.4 + lit * 0.6) : mix(theme.phosphorDim, theme.phosphorBright, lit);
  const glowBlur = (accent ? 12 : 6) + lit * 16;

  const lines = node.label.split("\n");

  const text = (
    <div
      style={{
        position: "relative",
        zIndex: 2,
        color: textColor,
        fontFamily: theme.fontMono,
        fontSize: theme.fontSize,
        lineHeight: 1.25,
        textAlign: "center",
        textShadow: textGlow(textColor, 4 + lit * 8),
        padding: "0 10px",
        whiteSpace: "pre",
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: node.x - node.width / 2,
        top: node.y - node.height / 2,
        width: node.width,
        height: node.height,
        opacity,
        transform,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: glow(glowColor, glowBlur),
      }}
    >
      {node.shape === "diamond" ? (
        <>
          <svg
            width={node.width}
            height={node.height}
            viewBox={`0 0 ${node.width} ${node.height}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <polygon
              points={`${node.width / 2},2 ${node.width - 2},${node.height / 2} ${
                node.width / 2
              },${node.height - 2} 2,${node.height / 2}`}
              fill={fill}
              stroke={stroke}
              strokeWidth={2.5}
            />
          </svg>
          {text}
        </>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: fill,
              border: `2.5px solid ${stroke}`,
              borderRadius: radiusFor(node.shape, node.height),
              boxShadow: `inset 0 0 18px ${theme.bgGlowInner}`,
            }}
          />
          {text}
        </>
      )}
    </div>
  );
};

function radiusFor(shape: LaidOutNode["shape"], height: number): number {
  switch (shape) {
    case "stadium":
      return height / 2;
    case "round":
      return 16;
    case "circle":
      return height / 2;
    default:
      return 6;
  }
}

// -- 颜色插值工具 (hex) ---------------------------------------
function mix(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

// rgba() 字符串之间插值
function mix2(a: string, b: string, t: number): string {
  const ca = parseRgba(a);
  const cb = parseRgba(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  const al = ca.a + (cb.a - ca.a) * t;
  return `rgba(${r}, ${g}, ${bl}, ${al.toFixed(3)})`;
}

// hex + alpha → rgba()
function rgbaOf(hex: string, a: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function parseRgba(s: string): { r: number; g: number; b: number; a: number } {
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (!m) return { r: 0, g: 0, b: 0, a: 1 };
  const parts = m[1].split(",").map((x) => parseFloat(x.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
}
