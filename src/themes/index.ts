import { glassTheme } from "./glass";
import { ivoryTheme } from "./ivory";
import { noirTheme } from "./noir";
import type { ThemeDefinition, ThemeName } from "./types";

export const THEMES: Record<ThemeName, ThemeDefinition> = {
  ivory: ivoryTheme,
  noir: noirTheme,
  glass: glassTheme,
};

export function isThemeName(value: string | undefined): value is ThemeName {
  return value === "ivory" || value === "noir" || value === "glass";
}

export function getTheme(name?: string): ThemeDefinition {
  if (isThemeName(name)) {
    return THEMES[name];
  }
  return THEMES.ivory;
}

export type { PresetName, ThemeDefinition, ThemeName } from "./types";

