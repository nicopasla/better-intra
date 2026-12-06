import type { ThemeSheets } from "./theme-sheets.ts";
import dark from "./theme-dark-v2.css?inline";

// The legacy v2 profile is themed by the dark sheet only; light mode simply
// removes it.
export const V2_THEME_SHEETS: ThemeSheets = {
  dark,
  light: null,
  lightOverrides: null,
};
