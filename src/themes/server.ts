import { cookies } from "next/headers";
import { DEFAULT_THEME } from "../../theme.config";
import { getTheme, isThemeName } from "./index";
import type { ThemeDefinition, ThemeName } from "./types";

export async function getActiveThemeName(): Promise<ThemeName> {
  const cookieStore = await cookies();
  const value = cookieStore.get("theme")?.value;
  return isThemeName(value) ? value : DEFAULT_THEME;
}

export async function getActiveTheme(): Promise<ThemeDefinition> {
  const name = await getActiveThemeName();
  return getTheme(name);
}

