import type { ThemeSheets } from "./theme-sheets.ts";
import dark from "./theme-dark-v3.css?inline";
import light from "./theme-light-default-v3.css?inline";
import lightOverrides from "./theme-light-v3.css?inline";

export const V3_THEME_SHEETS: ThemeSheets = { dark, light, lightOverrides };
