import { getConfig } from "../../../config.ts";
import { IS_PROFILE_V3 } from "../../../hosts.ts";
import {
  setCustomDaisyTheme,
  setCustomThemesEnabled,
} from "../../../utils/theme-styles.ts";
import {
  buildDaisyThemeCss,
  buildIntraVars,
  hexToTriplet,
  modeVarsFromResolved,
  resolvePalette,
} from "./custom-theme.ts";
import { getThemeSheets } from "./theme-sheets.ts";
import themesJson from "./themes.json";
import { refreshChipContrasts, startChipContrasts } from "./chip-contrast.ts";

type ThemeModeVars = {
  background: string;
  card: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  popover: string;
  popoverForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  input: string;
};

type ThemePreset = {
  primary: string;
  primaryForeground: string;
  ring: string;
  dark?: ThemeModeVars;
  light?: ThemeModeVars;
};

export const THEMES: Record<string, ThemePreset> = { ...themesJson };

/** Shared with public/theme-boot.js, which reads the cache at document_start. */
const BOOT_CACHE_KEY = "ft_intra_theme_boot";
const BOOT_GATE_CLASS = "ft-theme-pending";
const BOOT_STYLE_ID = "ft-theme-boot";

/**
 * Mirrors the resolved theme to localStorage for public/theme-boot.js. The
 * pre-paint script cannot read chrome.storage synchronously, and an Intra page
 * is a full navigation, so without this the light HTML paints first.
 */
function writeThemeBootCache(theme: "dark" | "light"): void {
  try {
    const styles = document.body
      ? getComputedStyle(document.body)
      : getComputedStyle(document.documentElement);
    const cache: {
      theme: "dark" | "light";
      background?: string;
      foreground?: string;
    } = { theme };
    const background = styles.backgroundColor;
    const foreground = styles.color;
    if (background && background !== "rgba(0, 0, 0, 0)") {
      cache.background = background;
    }
    if (foreground && foreground !== "rgba(0, 0, 0, 0)") {
      cache.foreground = foreground;
    }
    localStorage.setItem(BOOT_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* storage disabled or full */
  }
}

/**
 * Lifts the pre-paint gate from public/theme-boot.js. Called in the same task
 * as the stylesheet swap, so no intermediate (light) frame is painted.
 */
function clearThemeBoot(theme: "dark" | "light"): void {
  const root = document.documentElement;
  root.classList.remove(BOOT_GATE_CLASS);
  document.getElementById(BOOT_STYLE_ID)?.remove();
  root.style.colorScheme = theme;
  writeThemeBootCache(theme);
}

function toKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * Loads the active preset's daisyUI CSS into every shadow root and returns the
 * Intra CSS variables for the document-level theme. Runs on all hosts: the
 * project page lives on a non-v3 host, where the document theme is untouched.
 */
async function syncShadowTheme(): Promise<
  { valid: false } | { valid: true; isDark: boolean; vars: string[] }
> {
  const [themeId, customs] = await Promise.all([
    getConfig("PROFILE_THEME_PRESET"),
    getConfig("PROFILE_THEME_CUSTOMS"),
  ]);
  const isDark = document.documentElement.classList.contains("dark");

  const mine = (customs ?? []).find((c) => c.id === themeId);
  const builtinMap = themesJson as Record<string, unknown>;
  const isBuiltin =
    themeId === "dark" || themeId === "light" || !!builtinMap[themeId];

  if (!mine && !isBuiltin) {
    setCustomThemesEnabled(false);
    setCustomDaisyTheme(null);
    return { valid: false };
  }

  setCustomThemesEnabled(true);

  const palette = mine ? mine.colors[isDark ? "dark" : "light"] : {};
  const baseKey =
    mine || themeId === "dark" || themeId === "light" ? undefined : themeId;
  const vars = buildIntraVars(palette, isDark, baseKey);
  const resolved = resolvePalette(palette, isDark, baseKey);
  const composed: ThemePreset = {
    primary: hexToTriplet(resolved.accent),
    primaryForeground: hexToTriplet(resolved.accentText),
    ring: hexToTriplet(resolved.accent),
    dark: modeVarsFromResolved(resolved),
    light: modeVarsFromResolved(resolved),
  };

  // Expose the composed colors to the places that read `THEMES[themeId]`.
  const original = themesJson[themeId as keyof typeof themesJson] as
    | ThemePreset
    | undefined;
  THEMES[themeId] = mine ? composed : (original ?? composed);

  if (mine) {
    setCustomDaisyTheme(
      buildDaisyThemeCss(palette, isDark, undefined, themeId),
    );
  } else {
    setCustomDaisyTheme(null);
  }

  return { valid: true, isDark, vars };
}

export async function applyThemePreset() {
  let styleEl = document.getElementById(
    "better-intra-theme-preset",
  ) as HTMLStyleElement | null;

  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "better-intra-theme-preset";
    (document.head || document.documentElement).appendChild(styleEl);
  }

  const theme = await syncShadowTheme();
  const sheets = await getThemeSheets();
  if (!theme.valid) {
    styleEl.textContent = "";
    refreshChipContrasts();
    return;
  }

  const selector = theme.isDark
    ? "html.dark, html.dark body, html.dark #root"
    : "html:not(.dark), html:not(.dark) body, html:not(.dark) #root";
  let content = `${selector} {\n    ${theme.vars.join(";\n    ")};\n  }`;
  if (!theme.isDark && sheets.lightOverrides) {
    content += `\n${sheets.lightOverrides}`;
  }

  styleEl.textContent = content;
  (document.head || document.documentElement).appendChild(styleEl);
  // Colors can differ per preset (custom/community themes included), so
  // refresh the pre-paint cache once the final document palette is in place.
  writeThemeBootCache(theme.isDark ? "dark" : "light");
  refreshChipContrasts();
}

let lastAppliedTheme: "dark" | "light" | null = null;

export async function applyTheme(theme: "dark" | "light") {
  const isDark = theme === "dark";
  const isV3 = IS_PROFILE_V3;
  lastAppliedTheme = theme;
  // Only this host's sheets are loaded: v3 pages skip the ~56 KB legacy v2
  // sheet, v2 pages skip the v3 ones.
  const sheets = await getThemeSheets();

  if (!isV3) {
    let styleEl = document.getElementById("better-intra-theme-stylesheet");
    let presetEl = document.getElementById("better-intra-theme-preset");
    if (presetEl) presetEl.remove();
    if (isDark) {
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "better-intra-theme-stylesheet";
        (document.head || document.documentElement).appendChild(styleEl);
      }
      styleEl.textContent = sheets.dark;
      document.documentElement.classList.add("dark");
    } else {
      if (styleEl) styleEl.remove();
      document.documentElement.classList.remove("dark");
    }
    document.documentElement.removeAttribute("data-theme");
    if (document.body) document.body.classList.toggle("dark", isDark);
    sessionStorage.setItem("intra-theme", theme);
    clearThemeBoot(theme);
    return;
  }

  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.setAttribute("data-theme", theme);
  if (document.body) {
    document.body.classList.toggle("dark", isDark);
  }

  let styleEl = document.getElementById("better-intra-theme-stylesheet");

  if (isDark) {
    const css = sheets.dark;
    if (styleEl) {
      styleEl.textContent = css;
    } else {
      styleEl = document.createElement("style");
      styleEl.id = "better-intra-theme-stylesheet";
      styleEl.textContent = css;
      (document.head || document.documentElement).appendChild(styleEl);
    }
  } else if (isV3 && sheets.light) {
    const css = sheets.light;
    if (styleEl) {
      styleEl.textContent = css;
    } else {
      styleEl = document.createElement("style");
      styleEl.id = "better-intra-theme-stylesheet";
      styleEl.textContent = css;
      (document.head || document.documentElement).appendChild(styleEl);
    }
  } else if (styleEl) {
    styleEl.remove();
  }

  clearThemeBoot(theme);

  void applyThemePreset();

  reapplyProfileLook();

  sessionStorage.setItem("intra-theme", theme);
}

export async function getEffectiveTheme(): Promise<"dark" | "light"> {
  const savedTheme = await getConfig("BETTER_INTRA_THEME");

  if (savedTheme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  if (savedTheme === "schedule") {
    return getScheduledMode();
  }

  return (savedTheme as "dark" | "light") || "light";
}

/**
 * Resolves the daisyUI theme name to put on a `data-theme` attribute: the
 * active preset (built-in or custom) when one is selected, otherwise the
 * effective dark/light mode.
 */
export async function resolveDaisyTheme(): Promise<string> {
  const presetKey = (await getConfig("PROFILE_THEME_PRESET")) || "dark";
  if (presetKey !== "dark" && presetKey !== "light") return presetKey;
  return getEffectiveTheme();
}

async function getScheduledMode(): Promise<"dark" | "light"> {
  const { currentScheduledMode } = await import("./theme-schedule.ts");
  return currentScheduledMode();
}

let scheduleTimer: number | null = null;

function stopScheduleTimer(): void {
  if (scheduleTimer !== null) {
    window.clearInterval(scheduleTimer);
    scheduleTimer = null;
  }
}

async function checkScheduledFlip(): Promise<void> {
  const savedTheme = await getConfig("BETTER_INTRA_THEME");
  if (savedTheme !== "schedule") {
    stopScheduleTimer();
    return;
  }
  const mode = await getScheduledMode();
  const preset = await getConfig(
    mode === "dark"
      ? "THEME_SCHEDULE_DARK_PRESET"
      : "THEME_SCHEDULE_LIGHT_PRESET",
  );
  const currentPreset = await getConfig("PROFILE_THEME_PRESET");
  if (currentPreset !== preset) {
    await chrome.storage.local.set({ PROFILE_THEME_PRESET: preset });
  }
  if (mode !== currentMode()) {
    await applyTheme(mode);
  }
}

function startScheduleTimer(): void {
  if (scheduleTimer !== null) return;
  scheduleTimer = window.setInterval(() => {
    void checkScheduledFlip();
  }, 60_000);
  void checkScheduledFlip();
}

export async function getIsLight(): Promise<boolean> {
  return (await getEffectiveTheme()) === "light";
}

let themeManagerInitialized = false;
let themeManagerReady = false;
let themeResyncScheduled = false;

function scheduleThemeResync(): void {
  if (document.hidden || themeResyncScheduled) return;
  themeResyncScheduled = true;
  window.setTimeout(() => {
    themeResyncScheduled = false;
    if (!document.hidden) void ensureThemeApplied();
  }, 50);
}

function bindThemeResync(): void {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) scheduleThemeResync();
  });
  window.addEventListener("pageshow", scheduleThemeResync);
  window.addEventListener("focus", scheduleThemeResync);

  const root = document.documentElement;
  if (root) {
    new MutationObserver(scheduleThemeResync).observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
  }
  const head = document.head || root;
  if (head) {
    new MutationObserver(scheduleThemeResync).observe(head, {
      childList: true,
    });
  }
}

/**
 * Self-heal the document theme after Intra re-renders, changes the root
 * attributes or removes our injected style nodes while the tab is open in the
 * background. Uses the cached theme state; only re-applies when something is
 * missing.
 */
export async function ensureThemeApplied(): Promise<void> {
  if (!themeManagerReady) return;

  const expected =
    lastAppliedTheme ??
    (sessionStorage.getItem("intra-theme") as "dark" | "light" | null);
  let needsTheme = false;
  if (expected) {
    const root = document.documentElement;
    const isDark = expected === "dark";
    if (root.classList.contains("dark") !== isDark) needsTheme = true;
    if (IS_PROFILE_V3) {
      if (root.getAttribute("data-theme") !== expected) needsTheme = true;
      if (!document.getElementById("better-intra-theme-stylesheet")) {
        needsTheme = true;
      }
    } else if (isDark && !document.getElementById("better-intra-theme-stylesheet")) {
      needsTheme = true;
    }
  }
  if (needsTheme && expected) await applyTheme(expected);

  if (
    IS_PROFILE_V3 &&
    !document.getElementById("better-intra-theme-preset")
  ) {
    await applyThemePreset();
  }

  if (
    appliedLookLogin &&
    pendingLook &&
    !document.documentElement.style.getPropertyValue("--primary")
  ) {
    reapplyProfileLook();
  }
}

export async function initThemeManager() {
  const cachedTheme = sessionStorage.getItem("intra-theme") as
    | "dark"
    | "light"
    | null;
  // Start the storage read in parallel with the stylesheet chunk so the first
  // apply is not two serial round-trips.
  const initialThemePromise = getEffectiveTheme();
  if (cachedTheme) {
    await applyTheme(cachedTheme);
  }
  const initialTheme = await initialThemePromise;
  if (initialTheme !== cachedTheme) {
    await applyTheme(initialTheme);
  }

  // On non-v3 hosts (e.g. the redesigned project page) applyTheme never runs
  // applyThemePreset, so make sure shadow roots still get the preset CSS.
  void syncShadowTheme();

  // Intra's inline-coloured chips need their text measured against the theme.
  if (IS_PROFILE_V3) {
    startChipContrasts();
  }

  if ((await getConfig("BETTER_INTRA_THEME")) === "schedule") {
    startScheduleTimer();
  } else {
    stopScheduleTimer();
  }

  themeManagerReady = true;

  if (themeManagerInitialized) return;
  themeManagerInitialized = true;
  bindThemeResync();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.BETTER_INTRA_THEME) {
      sessionStorage.removeItem("intra-theme");
      try {
        localStorage.removeItem(BOOT_CACHE_KEY);
      } catch {
        /* storage disabled */
      }
      initThemeManager();
    }
    if (area === "local" && changes.PROFILE_THEME_PRESET) {
      void applyThemePreset();
    }
    if (area === "local" && changes.PROFILE_THEME_CUSTOMS) {
      void applyThemePreset();
    }
  });
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", async (e) => {
      const savedTheme = await getConfig("BETTER_INTRA_THEME");
      if (savedTheme === "system") {
        void applyTheme(e.matches ? "dark" : "light");
      }
    });
}

export interface ProfileLook {
  preset?: string;
  theme?: string;
}

let appliedLookLogin: string | null = null;
let appliedLookVars: string[] = [];
let pendingLook: { login: string; look: ProfileLook } | null = null;

function currentMode(): "dark" | "light" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** The owner's explicit mode must match the viewer's, otherwise their look is not applied. */
function modeMatches(ownerTheme: string | undefined): boolean {
  if (ownerTheme !== "dark" && ownerTheme !== "light") return true;
  return ownerTheme === currentMode();
}

function applyLookVars(vars: Record<string, string>): void {
  const root = document.documentElement;
  for (const key of appliedLookVars) root.style.removeProperty(key);
  appliedLookVars = [];
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
    appliedLookVars.push(key);
  }
}

function clearLookVars(): void {
  const root = document.documentElement;
  for (const key of appliedLookVars) root.style.removeProperty(key);
  appliedLookVars = [];
}

function isProfilePath(): boolean {
  if (!IS_PROFILE_V3) return false;
  return (
    location.pathname === "/" || /^\/users\/[^/]+\/?$/.test(location.pathname)
  );
}

let lookRouteWatcher: number | null = null;
let lookRouteListenersBound = false;

function handleLookRouteChange(): void {
  if (document.hidden) return;
  if (isViewingProfileLook() && !isProfilePath()) clearProfileLook();
}

function stopLookRouteWatcher(): void {
  if (lookRouteWatcher !== null) {
    clearInterval(lookRouteWatcher);
    lookRouteWatcher = null;
  }
}

function startLookRouteWatcher(): void {
  if (!lookRouteListenersBound) {
    lookRouteListenersBound = true;
    window.addEventListener("popstate", handleLookRouteChange);
    window.addEventListener("hashchange", handleLookRouteChange);
  }
  if (lookRouteWatcher !== null) return;
  lookRouteWatcher = window.setInterval(handleLookRouteChange, 700);
}

export function applyProfileLook(
  login: string,
  look: ProfileLook | null | undefined,
): void {
  pendingLook = look?.preset ? { login, look } : null;

  if (!look?.preset || !modeMatches(look.theme)) {
    clearProfileLook();
    return;
  }

  const preset = THEMES[look.preset];
  if (!preset) {
    clearProfileLook();
    return;
  }

  const isDark = currentMode() === "dark";
  const vars: Record<string, string> = {
    "--primary": preset.primary,
    "--primary-foreground": preset.primaryForeground,
    "--ring": preset.ring,
  };
  const modeVars = isDark ? preset.dark : preset.light;
  if (modeVars) {
    for (const [key, value] of Object.entries(modeVars)) {
      if (typeof value === "string") vars[`--${toKebab(key)}`] = value;
    }
  }

  applyLookVars(vars);
  appliedLookLogin = login;
  startLookRouteWatcher();
}

export function clearProfileLook(): void {
  clearLookVars();
  appliedLookLogin = null;
  stopLookRouteWatcher();
}

export function isViewingProfileLook(): boolean {
  return appliedLookLogin !== null;
}

function reapplyProfileLook(): void {
  if (pendingLook) applyProfileLook(pendingLook.login, pendingLook.look);
}
