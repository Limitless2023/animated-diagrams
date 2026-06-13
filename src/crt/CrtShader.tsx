// ============================================================
// CrtShader — 老式显像管屏幕滤镜 (纯 CSS, 离线可渲染)
// ------------------------------------------------------------
// 叠层: 扫描线 / 暗角 / 屏幕曲率 / 荧光闪烁 / 轻噪点
// 用 useCurrentFrame 驱动确定性闪烁 (渲染可复现)。
// 颜色随主题走 (useTheme)。
// ============================================================
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useTheme } from "../ThemeContext";

export const CrtShader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  // 确定性"荧光闪烁": 多个正弦叠加, 幅度很小
  const flicker = 0.97 + 0.02 * Math.sin(frame * 0.7) + 0.01 * Math.sin(frame * 2.3 + 1.2);

  // 极缓慢的水平滚动条 (roll bar)
  const rollY = ((frame * 1.5) % 140) - 40;

  // 把磷光主色拆成 rgb, 给 roll bar 用
  const phos = theme.phosphor;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {/* 背景辉光 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, ${theme.bgGlowInner} 0%, ${theme.bg} 55%, ${theme.bgGlowOuter} 100%)`,
        }}
      />

      {/* 内容层 (带整体荧光辉光 + 闪烁) */}
      <AbsoluteFill
        style={{
          opacity: flicker,
          filter: `brightness(1.04) drop-shadow(0 0 2px ${phos})`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* 扫描线 */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.0) 0px, rgba(0,0,0,0.0) 2px, rgba(0,0,0,0.22) 3px, rgba(0,0,0,0.22) 4px)",
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      {/* 缓慢滚动的亮带 (roll bar) */}
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${rollY}px`,
            height: 90,
            background: `linear-gradient(180deg, ${hexA(phos, 0)} 0%, ${hexA(phos, 0.05)} 50%, ${hexA(phos, 0)} 100%)`,
          }}
        />
      </AbsoluteFill>

      {/* 暗角 + 屏幕曲率 */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          boxShadow: "inset 0 0 220px 40px rgba(0,0,0,0.9)",
          borderRadius: 24,
        }}
      />

      {/* RGB 子像素轻微偏移 (色散感) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          opacity: 0.05,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,0,0,0.5) 0px, rgba(0,255,0,0.5) 1px, rgba(0,0,255,0.5) 2px)",
        }}
      />
    </AbsoluteFill>
  );
};

// hex (#rrggbb) + alpha → rgba()
function hexA(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
