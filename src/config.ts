/**
 * Manages all configuration for the Better Intra extension.
 * This file serves as the single source of truth for configuration keys,
 * their types, default values, and the logic for retrieving them from storage.
 */

import { readStored } from "./utils/storage-cache.ts";

/** A single mode's custom theme palette: role id -> hex color ("" = use default). */
export type CustomThemePalette = Record<string, string>;

/** User-defined theme colors for both modes, used when PROFILE_THEME_PRESET is "custom". */
export interface CustomTheme {
  dark: CustomThemePalette;
  light: CustomThemePalette;
}

/** A personalized theme saved from a built-in preset or the community. */
export interface CustomThemeEntry {
  id: string;
  name: string;
  author?: string;
  mode?: "dark" | "light";
  colors: CustomTheme;
}

/**
 * Defines the complete shape and types for all configuration options.
 * Using a strict interface ensures type safety across the application
 * and provides excellent autocompletion in the IDE.
 */
export interface BetterIntraConfig {
  // General Settings
  ACTIVE_SCRIPTS: string[];
  BETTER_INTRA_THEME: "dark" | "light" | "system" | "schedule";
  GENERAL_FONT: string;
  GENERAL_FONT_SCALE: number;
  GENERAL_FONT_FILE: string;
  GENERAL_FONT_FILE_NAME: string;
  GENERAL_FONT_FILE_HISTORY: { name: string; dataUri: string }[];
  DISABLE_ANIMATIONS: boolean;
  CHANGELOG_LAST_SEEN_VERSION: string;

  // Cloud Sync Settings
  CLOUD_SYNC_ENABLED: boolean;
  LAST_CLOUD_SYNC: number | null;
  CLOUD_REVISION: string | null;
  CLOUD_SYNC_CONFLICT: boolean;
  CLOUD_BASELINE: Record<string, unknown> | null;
  SETTINGS_BACKUP_LOCAL:
    | { at: number; settings: Record<string, unknown> }[]
    | null;
  CLOUD_TOKEN: string;
  CLOUD_LOGIN: string;
  CLOUD_AUTH_FAILED: boolean;
  ACCOUNT: object | null; // Stores user account info from 42 API

  // Logtime Feature Settings
  LOGTIME_GOAL_HOURS: number;
  LOGTIME_SHOW_AVERAGE: boolean;
  LOGTIME_SHOW_GOAL: boolean;
  LOGTIME_SHOW_TACOS: boolean;
  LOGTIME_SHOW_TOTAL_TACOS: boolean;
  LOGTIME_SHOW_STREAK: boolean;
  LOGTIME_EMOJI: string;
  LOGTIME_EMOJI_DIVISOR: number;
  LOGTIME_EMOJI_RATE: number;
  LOGTIME_MAX_EARNINGS: number;
  LOGTIME_SHOW_DAYS_MODE: "date" | "days" | "both";
  LOGTIME_CALENDAR_COLOR: string;
  LOGTIME_LABELS_COLOR: string;
  LOGTIME_RAINBOW_PALETTE: string;
  LOGTIME_CALENDAR_VIEW: string;

  // Clusters Feature Settings
  CLUSTERS_SHOW_MARKERS: boolean;
  CLUSTERS_DEFAULT_ID: string;

  // Profile Feature Settings
  PROFILE_EVENT_TYPE_FILTER: string;
  CLUSTERS_CAMPUS: string;
  PROFILE_IMAGE_URL: string;
  PROFILE_BANNER_URL: string;
  PROFILE_BANNER_MODE: "fill" | "fit";
  PROFILE_BANNER_COLOR: string;
  PROFILE_BACKGROUND_URL: string;
  PROFILE_BACKGROUND_MODE: "fill" | "fit";
  PROFILE_BACKGROUND_COLOR: string;
  PROFILE_CARD_ORDER: string[];
  PROFILE_USE_CUSTOM_COLOR: boolean;
  PROFILE_THEME_PRESET: string;
  PROFILE_THEME_LIKES: string[];
  PROFILE_THEME_CUSTOMS: CustomThemeEntry[];
  THEME_SCHEDULE_DARK_PRESET: string;
  THEME_SCHEDULE_LIGHT_PRESET: string;
  PROFILE_SHOW_MARKS: boolean;
  PROFILE_SHOW_ROULETTE: boolean;
  PROFILE_SHOW_ROULETTE_HISTORY: boolean;
  PROFILE_MARKS_SORT_ORDER: "newest_first" | "oldest_first";
  PROFILE_PROJECTS_SORT: boolean;
  PROFILE_MARKS_SHOW_REAL_DATE: boolean;
  PROFILE_LEVEL_NO_PADDING: boolean;
  PROFILE_SHOW_ACHIEVEMENTS: boolean;
  PROFILE_SHOW_EVALUATIONS: boolean;
  PROFILE_USE_MODERN_INFO_CARD: boolean;
  PROFILE_V2_BLACKHOLE: boolean;
  PROFILE_BLACKHOLE_SHOW_COUNTDOWN: boolean;
  PROFILE_AVATAR_BG: string;
  PROFILE_AVATAR_SHAPE: "round" | "square";
  PROFILE_GROUP_COLORS: Record<string, string>;
  PROFILE_DECORATION: string;
  PROFILE_AVATAR_POSITION_X: number;
  PROFILE_AVATAR_POSITION_Y: number;
  PROFILE_AVATAR_SCALE: number;
  PROFILE_BADGE_BG: string;
  PROFILE_BADGE_ORDER: string[];
  PROFILE_BADGE_WRAP: boolean;
  PROFILE_BADGE_ALIGN: "left" | "center" | "right";
  PROFILE_BADGE_AFTER_AVATAR: boolean;
  PROFILE_NAME_ALIGN: "left" | "center" | "right";
  PROFILE_USERNAME_BADGE_ALIGN: "left" | "center" | "right";
  PROFILE_USERNAME_BADGE_BG: string;
  PROFILE_USERNAME_BADGE_TEXT: string;
  PROFILE_USERNAME_BADGE_BORDER: string;
  PROFILE_USERNAME_BADGE_BORDER_WIDTH: number;
  PROFILE_USERNAME_BADGE_SHAPE: "square" | "rounded" | "pill";
  PROFILE_USERNAME_BADGE_TITLE_NEWLINE: boolean;
  PROFILE_USERNAME_BADGE_ANIMATION:
    | "none"
    | "glow"
    | "pulse"
    | "rainbow"
    | "shimmer"
    | "shimmer-reverse"
    | "shimmer-down"
    | "shimmer-up"
    | "shimmer-diagonal"
    | "float"
    | "wobble"
    | "bounce"
    | "heartbeat"
    | "shake"
    | "flash"
    | "rotate"
    | "gradient"
    | "ping"
    | "ants"
    | "conic"
    | "typewriter"
    | "marquee"
    | "neon"
    | "echo"
    | "softblur"
    | "elastic";
  PROFILE_USERNAME_BADGE_PADDING: number;
  PROFILE_IMAGE_HISTORY: string[];
  PROFILE_BANNER_HISTORY: string[];
  PROFILE_BACKGROUND_HISTORY: string[];

  // Shortcuts Feature Settings
  SHORTCUTS_LINKS: { name: string; url: string }[];
  SHORTCUTS_HIDE_IMPORTANT_LINKS: boolean;
  SHORTCUTS_ALIGNMENT: "left" | "center" | "right";

  FRIENDS_LIST: string[];
  FRIENDS_SORT_MODE: "name" | "level" | "wallet" | "correction" | "recent";
  FRIENDS_SORT_DIR: "asc" | "desc";
  FRIENDS_ONLINE_ONLY: boolean;
  SHOW_FRIENDS_WIDGET: boolean;
  SHOW_CUSTOM_AVATARS_IN_FRIENDS: boolean;
  FRIENDS_DATA_CACHE: { data: unknown[]; timestamp: number } | null;
  TRACKER_MODE:
    | "off"
    | "phoenix-1"
    | "phoenix-2"
    | "phoenix-3"
    | "phoenix-4"
    | "pegasus-bronze"
    | "pegasus-silver"
    | "pegasus-gold"
    | "pegasus-diamond"
    | "pegasus-vibranium";

  // Calendar Sync
  CALENDAR_SYNC_TOKEN: string;
  CALENDAR_EVENTS_HASH: string;
  ADVANCED_OPEN_LINKS_NEW_TAB: boolean;

  // Subject Tracker
  SUBJECT_TRACKER_ENABLED: boolean;
  SUBJECT_TRACKER_STATE: Record<
    string,
    {
      lastUrl?: string;
      versionDate?: number;
      checkedAt?: number;
    }
  >;
  SUBJECT_TRACKER_STATE_VERSION: number;

  // Project graph
  GRAPH_ZOOM_IN_PROGRESS: boolean;
}

/**
 * Provides the default values for every configuration key.
 * This object is used as a fallback if a value is not found in chrome.storage.local.
 * It must implement the BetterIntraConfig interface to ensure all keys have a default.
 */
export const CONFIG_DEFAULT: BetterIntraConfig = {
  ACTIVE_SCRIPTS: ["logtime", "clusters", "profile", "shortcuts"],
  CLOUD_SYNC_ENABLED: false,
  LAST_CLOUD_SYNC: null,
  CLOUD_REVISION: null,
  CLOUD_SYNC_CONFLICT: false,
  CLOUD_BASELINE: null,
  SETTINGS_BACKUP_LOCAL: null,
  CLOUD_TOKEN: "",
  CLOUD_LOGIN: "",
  CLOUD_AUTH_FAILED: false,
  ACCOUNT: null,

  LOGTIME_GOAL_HOURS: 140,
  LOGTIME_SHOW_AVERAGE: true,
  LOGTIME_SHOW_GOAL: true,
  DISABLE_ANIMATIONS: false,
  CHANGELOG_LAST_SEEN_VERSION: "",
  LOGTIME_SHOW_TACOS: false,
  LOGTIME_SHOW_TOTAL_TACOS: false,
  LOGTIME_SHOW_STREAK: true,
  LOGTIME_EMOJI: "🌮",
  LOGTIME_EMOJI_DIVISOR: 8.7,
  LOGTIME_EMOJI_RATE: 2,
  LOGTIME_MAX_EARNINGS: 500,
  LOGTIME_SHOW_DAYS_MODE: "date",
  LOGTIME_CALENDAR_COLOR: "#00BCBA",
  LOGTIME_LABELS_COLOR: "#26a641",
  LOGTIME_RAINBOW_PALETTE: "rainbow",
  LOGTIME_CALENDAR_VIEW: "normal",

  CLUSTERS_SHOW_MARKERS: true,
  CLUSTERS_DEFAULT_ID: "",

  PROFILE_EVENT_TYPE_FILTER: "all",
  CLUSTERS_CAMPUS: "",
  PROFILE_IMAGE_URL: "",
  PROFILE_BANNER_URL: "",
  PROFILE_BANNER_MODE: "fill",
  PROFILE_BANNER_COLOR: "",
  PROFILE_BACKGROUND_URL: "",
  PROFILE_BACKGROUND_MODE: "fill",
  PROFILE_BACKGROUND_COLOR: "",
  PROFILE_CARD_ORDER: [
    "AGENDA",
    "EVALUATIONS",
    "LOGTIME",
    "ACHIEVEMENTS",
    "PROJECTS",
    "THURSDAY ROULETTE",
  ],
  PROFILE_USE_CUSTOM_COLOR: true,
  PROFILE_THEME_PRESET: "dark",
  PROFILE_THEME_LIKES: [],
  PROFILE_THEME_CUSTOMS: [],
  THEME_SCHEDULE_DARK_PRESET: "dark",
  THEME_SCHEDULE_LIGHT_PRESET: "light",
  PROFILE_SHOW_MARKS: true,
  PROFILE_SHOW_ROULETTE: true,
  PROFILE_SHOW_ROULETTE_HISTORY: true,
  PROFILE_MARKS_SORT_ORDER: "newest_first",
  PROFILE_PROJECTS_SORT: true,
  PROFILE_MARKS_SHOW_REAL_DATE: false,
  PROFILE_LEVEL_NO_PADDING: false,
  PROFILE_SHOW_ACHIEVEMENTS: true,
  PROFILE_SHOW_EVALUATIONS: false,
  PROFILE_USE_MODERN_INFO_CARD: true,
  PROFILE_V2_BLACKHOLE: false,
  PROFILE_BLACKHOLE_SHOW_COUNTDOWN: true,
  PROFILE_AVATAR_BG: "transparent",
  PROFILE_AVATAR_SHAPE: "round",
  PROFILE_GROUP_COLORS: {},
  PROFILE_DECORATION: "none",
  PROFILE_AVATAR_POSITION_X: 50,
  PROFILE_AVATAR_POSITION_Y: 50,
  PROFILE_AVATAR_SCALE: 100,
  PROFILE_BADGE_BG: "",
  PROFILE_BADGE_ORDER: [],
  PROFILE_BADGE_WRAP: true,
  PROFILE_BADGE_ALIGN: "center",
  PROFILE_BADGE_AFTER_AVATAR: false,
  PROFILE_NAME_ALIGN: "left",
  PROFILE_USERNAME_BADGE_ALIGN: "left",
  PROFILE_USERNAME_BADGE_BG: "",
  PROFILE_USERNAME_BADGE_TEXT: "",
  PROFILE_USERNAME_BADGE_BORDER: "",
  PROFILE_USERNAME_BADGE_BORDER_WIDTH: 1,
  PROFILE_USERNAME_BADGE_SHAPE: "rounded",
  PROFILE_USERNAME_BADGE_TITLE_NEWLINE: true,
  PROFILE_USERNAME_BADGE_ANIMATION: "none",
  PROFILE_USERNAME_BADGE_PADDING: 4,
  PROFILE_IMAGE_HISTORY: [],
  PROFILE_BANNER_HISTORY: [],
  PROFILE_BACKGROUND_HISTORY: [],

  BETTER_INTRA_THEME: "dark",
  GENERAL_FONT: "noto-sans",
  GENERAL_FONT_SCALE: 100,
  GENERAL_FONT_FILE: "",
  GENERAL_FONT_FILE_NAME: "",
  GENERAL_FONT_FILE_HISTORY: [],
  SHORTCUTS_LINKS: [],
  SHORTCUTS_HIDE_IMPORTANT_LINKS: false,
  SHORTCUTS_ALIGNMENT: "left",

  FRIENDS_LIST: [],
  FRIENDS_SORT_MODE: "level",
  FRIENDS_SORT_DIR: "desc",
  FRIENDS_ONLINE_ONLY: false,
  SHOW_FRIENDS_WIDGET: true,
  SHOW_CUSTOM_AVATARS_IN_FRIENDS: true,
  FRIENDS_DATA_CACHE: null,
  TRACKER_MODE: "off",

  CALENDAR_SYNC_TOKEN: "",
  CALENDAR_EVENTS_HASH: "",
  ADVANCED_OPEN_LINKS_NEW_TAB: true,

  SUBJECT_TRACKER_STATE: {},
  SUBJECT_TRACKER_STATE_VERSION: 0,
  SUBJECT_TRACKER_ENABLED: true,
  GRAPH_ZOOM_IN_PROGRESS: true,
};

/**
 * A type representing all possible configuration keys, derived directly
 * from the BetterIntraConfig interface to prevent any mismatches.
 */
export type ConfigKey = keyof BetterIntraConfig;

export const CLOUD_SYNC_KEYS: ConfigKey[] = [
  "ACTIVE_SCRIPTS",
  "BETTER_INTRA_THEME",
  "GENERAL_FONT",
  "GENERAL_FONT_SCALE",
  "DISABLE_ANIMATIONS",
  "LOGTIME_GOAL_HOURS",
  "LOGTIME_SHOW_AVERAGE",
  "LOGTIME_SHOW_GOAL",
  "LOGTIME_SHOW_TACOS",
  "LOGTIME_SHOW_TOTAL_TACOS",
  "LOGTIME_SHOW_STREAK",
  "LOGTIME_EMOJI",
  "LOGTIME_EMOJI_DIVISOR",
  "LOGTIME_EMOJI_RATE",
  "LOGTIME_MAX_EARNINGS",
  "LOGTIME_SHOW_DAYS_MODE",
  "LOGTIME_CALENDAR_COLOR",
  "LOGTIME_LABELS_COLOR",
  "LOGTIME_RAINBOW_PALETTE",
  "LOGTIME_CALENDAR_VIEW",
  "CLUSTERS_SHOW_MARKERS",
  "CLUSTERS_DEFAULT_ID",
  "PROFILE_EVENT_TYPE_FILTER",
  "CLUSTERS_CAMPUS",
  "PROFILE_IMAGE_URL",
  "PROFILE_BANNER_URL",
  "PROFILE_BANNER_MODE",
  "PROFILE_BANNER_COLOR",
  "PROFILE_BACKGROUND_URL",
  "PROFILE_BACKGROUND_MODE",
  "PROFILE_BACKGROUND_COLOR",
  "PROFILE_CARD_ORDER",
  "PROFILE_USE_CUSTOM_COLOR",
  "PROFILE_THEME_PRESET",
  "PROFILE_THEME_CUSTOMS",
  "THEME_SCHEDULE_DARK_PRESET",
  "THEME_SCHEDULE_LIGHT_PRESET",
  "PROFILE_SHOW_MARKS",
  "PROFILE_SHOW_ROULETTE",
  "PROFILE_SHOW_ROULETTE_HISTORY",
  "PROFILE_MARKS_SORT_ORDER",
  "PROFILE_PROJECTS_SORT",
  "PROFILE_MARKS_SHOW_REAL_DATE",
  "PROFILE_LEVEL_NO_PADDING",
  "PROFILE_SHOW_ACHIEVEMENTS",
  "PROFILE_SHOW_EVALUATIONS",
  "PROFILE_USE_MODERN_INFO_CARD",
  "PROFILE_V2_BLACKHOLE",
  "PROFILE_BLACKHOLE_SHOW_COUNTDOWN",
  "PROFILE_AVATAR_BG",
  "PROFILE_AVATAR_SHAPE",
  "PROFILE_GROUP_COLORS",
  "PROFILE_DECORATION",
  "PROFILE_AVATAR_POSITION_X",
  "PROFILE_AVATAR_POSITION_Y",
  "PROFILE_AVATAR_SCALE",
  "PROFILE_BADGE_BG",
  "PROFILE_BADGE_ORDER",
  "PROFILE_BADGE_WRAP",
  "PROFILE_BADGE_ALIGN",
  "PROFILE_BADGE_AFTER_AVATAR",
  "PROFILE_NAME_ALIGN",
  "PROFILE_USERNAME_BADGE_ALIGN",
  "PROFILE_USERNAME_BADGE_BG",
  "PROFILE_USERNAME_BADGE_TEXT",
  "PROFILE_USERNAME_BADGE_BORDER",
  "PROFILE_USERNAME_BADGE_BORDER_WIDTH",
  "PROFILE_USERNAME_BADGE_SHAPE",
  "PROFILE_USERNAME_BADGE_TITLE_NEWLINE",
  "PROFILE_USERNAME_BADGE_ANIMATION",
  "PROFILE_USERNAME_BADGE_PADDING",
  "PROFILE_IMAGE_HISTORY",
  "PROFILE_BANNER_HISTORY",
  "PROFILE_BACKGROUND_HISTORY",
  "SHORTCUTS_LINKS",
  "SHORTCUTS_HIDE_IMPORTANT_LINKS",
  "SHORTCUTS_ALIGNMENT",
  "FRIENDS_LIST",
  "FRIENDS_SORT_MODE",
  "FRIENDS_SORT_DIR",
  "FRIENDS_ONLINE_ONLY",
  "SHOW_FRIENDS_WIDGET",
  "SHOW_CUSTOM_AVATARS_IN_FRIENDS",
  "CALENDAR_SYNC_TOKEN",
  "CALENDAR_EVENTS_HASH",
  "ADVANCED_OPEN_LINKS_NEW_TAB",
  "CLOUD_SYNC_ENABLED",
  "TRACKER_MODE",
];

export const VISUAL_CLOUD_KEYS: ConfigKey[] = [
  "PROFILE_IMAGE_URL",
  "PROFILE_BANNER_URL",
  "PROFILE_BANNER_MODE",
  "PROFILE_BANNER_COLOR",
  "PROFILE_BACKGROUND_URL",
  "PROFILE_BACKGROUND_MODE",
  "PROFILE_BACKGROUND_COLOR",
  "PROFILE_AVATAR_BG",
  "PROFILE_AVATAR_SHAPE",
  "PROFILE_GROUP_COLORS",
  "PROFILE_DECORATION",
  "PROFILE_AVATAR_POSITION_X",
  "PROFILE_AVATAR_POSITION_Y",
  "PROFILE_AVATAR_SCALE",
  "PROFILE_BADGE_BG",
  "PROFILE_NAME_ALIGN",
  "PROFILE_USERNAME_BADGE_ALIGN",
  "PROFILE_USERNAME_BADGE_BG",
  "PROFILE_USERNAME_BADGE_TEXT",
  "PROFILE_USERNAME_BADGE_BORDER",
  "PROFILE_USERNAME_BADGE_BORDER_WIDTH",
  "PROFILE_USERNAME_BADGE_SHAPE",
  "PROFILE_USERNAME_BADGE_TITLE_NEWLINE",
  "PROFILE_USERNAME_BADGE_ANIMATION",
  "PROFILE_USERNAME_BADGE_PADDING",
  "PROFILE_IMAGE_HISTORY",
  "PROFILE_BANNER_HISTORY",
  "PROFILE_BACKGROUND_HISTORY",
];

/**
 * Storage keys that hold transient app state rather than user settings. They
 * live here so every key the extension writes is declared in one place, but
 * outside `BetterIntraConfig` so cloud sync never applies them.
 */
export const STATE_KEYS = {
  PENDING_WELCOME: "PENDING_WELCOME",
  WELCOME_ACTIVE_UNTIL: "WELCOME_ACTIVE_UNTIL",
  PENDING_OPEN_HUB: "PENDING_OPEN_HUB",
  PENDING_SETTINGS_RESTORE: "PENDING_SETTINGS_RESTORE",
  CLOUD_DEVICE_NAME: "CLOUD_DEVICE_NAME",
} as const;

/**
 * Asynchronously retrieves a configuration value from storage.
 *
 * This generic function is the primary way to access configuration throughout the extension.
 * It fetches the value for the given `key` from `chrome.storage.local`.
 * If the value is not found in storage, it returns the corresponding default value
 * from the `CONFIG_DEFAULT` object.
 *
 * It also includes a helpful feature to automatically parse stringified JSON
 * for values that are objects or arrays.
 *
 * @param key The configuration key to retrieve.
 * @returns A promise that resolves to the value of the requested configuration key,
 *          with the correct type inferred from the BetterIntraConfig interface.
 */
export const getConfig = async <T extends ConfigKey>(
  key: T,
): Promise<BetterIntraConfig[T]> => {
  const res = await readStored([key]);
  return normalizeConfigValue(key, res[key]);
};

/**
 * Batched variant of getConfig(): at most one storage round-trip for several
 * keys (none once they are cached, see utils/storage-cache.ts).
 * Prefer it when a feature needs many settings at once; awaiting getConfig()
 * fifteen times in a row used to add fifteen serial IPC calls on start-up.
 */
export const getConfigMany = async <K extends ConfigKey>(
  keys: readonly K[],
): Promise<Pick<BetterIntraConfig, K>> => {
  const res = await readStored(keys);
  const out = {} as Pick<BetterIntraConfig, K>;
  for (const key of keys) {
    out[key] = normalizeConfigValue(key, res[key]);
  }
  return out;
};

/**
 * Some legacy callers serialize arrays/objects as JSON strings (e.g. hub
 * settings, friends list). Parse those back so consumers get the declared type.
 */
export function parseLegacyJson(value: unknown): unknown {
  if (
    typeof value === "string" &&
    (value.startsWith("[") || value.startsWith("{"))
  ) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

/** Keys whose values are still persisted as JSON strings for backwards compatibility. */
const JSON_STRING_KEYS: ReadonlySet<ConfigKey> = new Set<ConfigKey>([
  "ACTIVE_SCRIPTS",
  "SHORTCUTS_LINKS",
  "FRIENDS_LIST",
]);

/**
 * Inverse of getConfig(): write a single config value using the same on-disk
 * representation each key already uses (a JSON string for the legacy keys,
 * the raw value otherwise).
 */
export const setConfig = async <T extends ConfigKey>(
  key: T,
  value: BetterIntraConfig[T],
): Promise<void> => {
  await chrome.storage.local.set({ [key]: serializeConfigValue(key, value) });
};

/** Batched variant of setConfig(): one storage write for several keys. */
export const setConfigMany = async (
  values: Partial<BetterIntraConfig>,
): Promise<void> => {
  const items: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    items[key] = serializeConfigValue(key as ConfigKey, value);
  }
  await chrome.storage.local.set(items);
};

function serializeConfigValue(key: ConfigKey, value: unknown): unknown {
  return JSON_STRING_KEYS.has(key) ? JSON.stringify(value) : value;
}

/** Apply defaults, legacy JSON-string parsing and per-key fix-ups to a raw stored value. */
function normalizeConfigValue<T extends ConfigKey>(
  key: T,
  raw: unknown,
): BetterIntraConfig[T] {
  let value: unknown = raw !== undefined ? raw : CONFIG_DEFAULT[key];

  value = parseLegacyJson(value);

  if (key === "PROFILE_CARD_ORDER" && Array.isArray(value)) {
    const raw = value.filter(
      (s): s is string => typeof s === "string" && s.trim() !== "",
    );
    const stored: string[] = [];
    const storedSet = new Set<string>();
    for (const entry of raw) {
      const hidden = entry.startsWith("-");
      let name = entry.replace(/^-/, "").trim();
      if (/^last achievements$/i.test(name)) name = "ACHIEVEMENTS";
      const key = name.toUpperCase();
      if (storedSet.has(key)) continue;
      storedSet.add(key);
      stored.push(`${hidden ? "-" : ""}${name}`);
    }
    const defaults = CONFIG_DEFAULT.PROFILE_CARD_ORDER;
    for (const def of defaults) {
      if (!storedSet.has(def.toUpperCase())) {
        storedSet.add(def.toUpperCase());
        stored.push(def);
      }
    }
    value = stored;
  }

  return value as BetterIntraConfig[T];
}
