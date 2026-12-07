import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const VALID_THEMES = ["noir", "ivory", "glass"] as const;
const VALID_PRESETS = ["landing", "dashboard", "portfolio", "ecommerce"] as const;

const [theme = "ivory", preset = "landing"] = process.argv.slice(2);

if (!VALID_THEMES.includes(theme as (typeof VALID_THEMES)[number])) {
  console.error(`Theme tidak valid: "${theme}". Pilihan: ${VALID_THEMES.join(", ")}`);
  process.exit(1);
}

if (!VALID_PRESETS.includes(preset as (typeof VALID_PRESETS)[number])) {
  console.error(`Preset tidak valid: "${preset}". Pilihan: ${VALID_PRESETS.join(", ")}`);
  process.exit(1);
}

const configPath = resolve(process.cwd(), "theme.config.ts");
const content = `import type { PresetName, ThemeName } from "@/themes/types";

export const DEFAULT_THEME: ThemeName = "${theme}";
export const DEFAULT_PRESET: PresetName = "${preset}";
export const AUTH_LAYOUT = "split" as const;
`;

writeFileSync(configPath, content, "utf8");
console.log(`theme.config.ts diperbarui: theme="${theme}", preset="${preset}"`);

