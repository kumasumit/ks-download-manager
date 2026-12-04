// The window's theme: System default, Light or Dark (Settings, Appearance, Theme). ks-utility's
// `applyTheme` sets `data-theme` (the palettes in index.css) and follows the system live while the
// choice is System default. Rust keeps the saved choice and the window's own theme (title bar).
import { applyTheme, parseThemeMode, type ThemeMode } from "ks-utility";

let stop: (() => void) | null = null;

/** Applies the saved choice (any stored text; unknown reads as "system") and returns the mode. */
export function setTheme(stored: unknown): ThemeMode {
  const mode = parseThemeMode(stored);
  stop?.();
  stop = applyTheme(mode);
  return mode;
}
