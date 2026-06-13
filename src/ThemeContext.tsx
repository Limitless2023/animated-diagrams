// ============================================================
// 主题 Context — 让任意 composition 切换皮肤
// ------------------------------------------------------------
// 用法: <ThemeProvider theme={themes.amber}> ... </ThemeProvider>
// 组件内: const t = useTheme();
// ============================================================
import React, { createContext, useContext } from "react";
import { crtGreen, type Palette } from "./themes";

const ThemeCtx = createContext<Palette>(crtGreen);

export const ThemeProvider: React.FC<{ theme: Palette; children: React.ReactNode }> = ({
  theme,
  children,
}) => <ThemeCtx.Provider value={theme}>{children}</ThemeCtx.Provider>;

export const useTheme = (): Palette => useContext(ThemeCtx);
