import { IS_PROFILE_V3 } from "../../../hosts.ts";

/**
 * The profile theme stylesheets are host-specific: v3 pages must not pay for
 * the ~56 KB legacy v2 sheet, and v2 pages must not carry the v3 ones. Loading
 * the right set lazily keeps both out of the always-loaded entry.
 */
export interface ThemeSheets {
  /** Base stylesheet for dark mode. */
  dark: string;
  /** Base stylesheet for light mode on v3 (null on v2, which needs none). */
  light: string | null;
  /** Light-mode preset overrides appended to the generated variable block. */
  lightOverrides: string | null;
}

let loading: Promise<ThemeSheets> | null = null;

/** Resolve the stylesheets for the current host, at most once per page. */
export function getThemeSheets(): Promise<ThemeSheets> {
  loading ??= IS_PROFILE_V3
    ? import("./theme-sheets-v3.ts").then((m) => m.V3_THEME_SHEETS)
    : import("./theme-sheets-v2.ts").then((m) => m.V2_THEME_SHEETS);
  return loading;
}
