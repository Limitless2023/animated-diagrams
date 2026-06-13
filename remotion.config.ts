// ============================================================
// Remotion 全局渲染配置
// ============================================================
import { Config } from "@remotion/cli/config";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
// CRT 滤镜含半透明叠层，关闭以避免黑边
Config.setPixelFormat("yuv420p");

// ------------------------------------------------------------
// 复用本机已安装的 Playwright headless Chrome，避免每次重新下载
// Remotion 自带的 chrome-headless-shell (~150MB)。
// 找不到则回落到 Remotion 默认下载逻辑。
// ------------------------------------------------------------
function findPlaywrightShell(): string | null {
  const base = join(homedir(), "Library/Caches/ms-playwright");
  if (!existsSync(base)) return null;
  const dirs = readdirSync(base)
    .filter((d) => d.startsWith("chromium_headless_shell-"))
    .sort()
    .reverse();
  for (const d of dirs) {
    const bin = join(base, d, "chrome-headless-shell-mac-arm64", "chrome-headless-shell");
    if (existsSync(bin)) return bin;
  }
  return null;
}

const shell = findPlaywrightShell();
if (shell) {
  Config.setBrowserExecutable(shell);
}
