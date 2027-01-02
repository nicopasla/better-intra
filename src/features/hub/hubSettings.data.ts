import CLOCK from "../../assets/svg/clock.svg?raw";
import CALENDAR from "../../assets/svg/calendar.svg?raw";
import USER from "../../assets/svg/user.svg?raw";
import SHORTCUT from "../../assets/svg/shortcut.svg?raw";
import ABOUT from "../../assets/svg/about.svg?raw";
import SMARTPHONE_SVG from "../../assets/svg/smartphone.svg?raw";
import ADVANCED_SVG from "../../assets/svg/advanced.svg?raw";
import USER_COG_SVG from "../../assets/svg/user-cog.svg?raw";
import GRID_SVG from "../../assets/svg/grid.svg?raw";
import PALETTE_SVG from "../../assets/svg/palette.svg?raw";
import { CONFIG_DEFAULT, ConfigKey } from "../../config.ts";
import { RAINBOW_PALETTES } from "../logtime/rainbow-presets.ts";
import { SANS_FONTS } from "../../utils/fonts.ts";

export const HUB_INFO = {
  name: "Better Intra",
  version: __APP_VERSION__,
  author: "https://github.com/nicopasla",
  github: "https://github.com/nicopasla/better-intra",
  issues: "https://github.com/nicopasla/better-intra/issues",
  license: "MIT",
} as const;

export const FEATURE_DEFS = [
  {
    id: "appearance",
    name: "Appearance",
    icon: PALETTE_SVG,
    desc: "Themes, accent colors, and fonts.",
    cols: 2,
    subTabs: [
      { id: "theme", name: "Theme", icon: PALETTE_SVG },
      { id: "logtime", name: "Logtime", icon: CLOCK },
    ],
  },
  {
    id: "profile",
    name: "Profile",
    icon: USER,
    desc: "Dashboard cards, achievements, marks, and events.",
    cols: 2,
  },
  {
    id: "extras",
    name: "Add-ons",
    icon: GRID_SVG,
    desc: "Optional extras for profiles, projects, and evaluations.",
    cols: 3,
  },
  {
    id: "logtime",
    name: "Logtime",
    icon: CLOCK,
    desc: "Weekly and total hours, goals, streaks, and emoji earnings.",
    cols: 3,
    hideFromTopLevel: true,
  },
  {
    id: "shortcuts",
    name: "Shortcuts",
    icon: SHORTCUT,
    desc: "Custom navigation links on your profile.",
    cols: 3,
  },
  {
    id: "notifications",
    name: "Mobile",
    icon: SMARTPHONE_SVG,
    desc: "Install the Better Intra mobile app for push notifications.",
  },
  {
    id: "calendar",
    name: "Calendar",
    icon: CALENDAR,
    desc: "See your upcoming 42 events in any calendar app.",
  },
  {
    id: "advanced",
    name: "Advanced",
    icon: ADVANCED_SVG,
    desc: "Links, animations, maintenance, backups, and onboarding.",
    cols: 2,
  },
  {
    id: "account",
    name: "Account",
    icon: USER_COG_SVG,
    desc: "Connect your 42 account, sync settings, and manage sessions.",
  },
  {
    id: "about",
    name: "About",
    icon: ABOUT,
    desc: "Information about Better Intra and its technical stack.",
  },
] as const;

export type FeatureId = (typeof FEATURE_DEFS)[number]["id"];
export const FEATURE_IDS = new Set<FeatureId>(FEATURE_DEFS.map((f) => f.id));

/** Narrow an arbitrary string (e.g. a `data-*` attribute) to a feature id. */
export function isFeatureId(value: unknown): value is FeatureId {
  return typeof value === "string" && FEATURE_IDS.has(value as FeatureId);
}

export const STORAGE_KEY = "ACTIVE_SCRIPTS";

export type SettingKind =
  | "toggle"
  | "number"
  | "text"
  | "url"
  | "select"
  | "color"
  | "radio-group"
  | "divider"
  | "shortcuts"
  | "emoji"
  | "about"
  | "card-order"
  | "action"
  | "notifications-panel"
  | "calendar-panel"
  | "theme-accent"
  | "rainbow-palette"
  | "campus-info"
  | "font-preset"
  | "font-scale"
  | "font-import"
  | "feature-cards";

export { INTRA_FONT } from "../logtime/constants.ts";

export type FeatureCardOption = {
  label?: string;
  value?: string;
  color?: string;
  font?: string;
  desc?: string;
  divider?: boolean;
  dependsOn?: ConfigKey;
  requiresCloud?: boolean;
  big?: boolean;
  subToggle?: {
    label: string;
    value: string;
    desc?: string;
    requiresCloud?: boolean;
    dependsOn?: ConfigKey;
  };
};

export type SubTabDef = {
  id: string;
  name: string;
  icon?: string;
};

const THEME_PRESET_OPTIONS: readonly FeatureCardOption[] = [
  { label: "Light" },
  { label: "Default Light", value: "light", color: "181 100% 37%" },
  { label: "Cupcake", value: "cupcake", color: "183 47% 59%" },
  { label: "Bumblebee", value: "bumblebee", color: "45 100% 44%" },
  { label: "Emerald", value: "emerald", color: "141 50% 60%" },
  { label: "Corporate", value: "corporate", color: "223 49% 53%" },
  { label: "Retro", value: "retro", color: "10 70% 62%" },
  { label: "Valentine", value: "valentine", color: "346 79% 65%" },
  { label: "Garden", value: "garden", color: "0 65% 54%" },
  { label: "Lofi", value: "lofi", color: "0 0% 16%" },
  { label: "Pastel", value: "pastel", color: "295 47% 82%" },
  { label: "Fantasy", value: "fantasy", color: "285 60% 40%" },
  { label: "Wireframe", value: "wireframe", color: "0 0% 87%" },
  { label: "Cmyk", value: "cmyk", color: "220 62% 55%" },
  { label: "Autumn", value: "autumn", color: "11 56% 35%" },
  { label: "Acid", value: "acid", color: "319 57% 51%" },
  { label: "Lemonade", value: "lemonade", color: "106 50% 42%" },
  { label: "Winter", value: "winter", color: "226 59% 52%" },
  { label: "Nord", value: "nord", color: "211 37% 54%" },
  { label: "Caramellatte", value: "caramellatte", color: "0 0% 0%" },
  { label: "Silk", value: "silk", color: "230 21% 23%" },
  { label: "Soap", value: "soap", color: "4 68% 66%" },
  { label: "Citrus", value: "citrus", color: "51 100% 50%" },
  { label: "Twilight", value: "twilight", color: "0 100% 71%" },
  { divider: true },
  { label: "Dark" },
  { label: "Default Dark", value: "dark", color: "199 89% 48%" },
  { label: "Neon", value: "neon", color: "324 100% 50%" },
  { label: "Synthwave", value: "synthwave", color: "327 92% 68%" },
  { label: "Forest", value: "forest", color: "141 71% 42%" },
  { label: "Halloween", value: "halloween", color: "34 100% 50%" },
  { label: "Dracula", value: "dracula", color: "326 100% 74%" },
  { label: "Night", value: "night", color: "199 93% 60%" },
  { label: "Sunset", value: "sunset", color: "16 100% 68%" },
  { label: "Luxury", value: "luxury", color: "0 0% 100%" },
  { label: "Cyberpunk", value: "cyberpunk", color: "341 100% 70%" },
  { label: "Arthur", value: "dim", color: "108 66% 73%" },
  { label: "Black", value: "black", color: "0 0% 23%" },
  { label: "Aubergine", value: "coffee", color: "30 66% 58%" },
  { label: "Aqua", value: "aqua", color: "182 90% 51%" },
  { label: "Seishin", value: "seishin", color: "44 100% 49%" },
  { divider: true },
  { label: "Custom", value: "custom", color: "280 70% 60%" },
];

export type HubSettingDef = {
  feature: FeatureId;
  subTab?: string;
  label: string;
  key?: ConfigKey;
  desc?: string;
  kind: SettingKind;
  nullable?: boolean;
  defaultValue?: unknown;
  options?: readonly FeatureCardOption[];
  grid?: boolean;
  colSpan?: number;
  fullWidth?: boolean;
  group?: string;
  groupLabel?: string;
  groupInline?: boolean;
  groupFlex?: number;
  dependsOn?: ConfigKey;
  requiresCloud?: boolean;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  actionLabel?: string;
  actionType?:
    | "export"
    | "import"
    | "reset"
    | "backup"
    | "reload-campus"
    | "welcome"
    | "tour"
    | "join-beta";
};

export const HUB_SETTING_DEFS: Record<FeatureId, readonly HubSettingDef[]> = {
  logtime: [
    {
      feature: "logtime",
      key: "LOGTIME_GOAL_HOURS",
      label: "Monthly goal",
      desc: "Hours to reach every month.",
      kind: "number",
      min: 0,
      step: 1,
      defaultValue: CONFIG_DEFAULT.LOGTIME_GOAL_HOURS,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "logtime",
      key: "LOGTIME_SHOW_AVERAGE",
      label: "Show average",
      desc: "Shows your average hours per active day.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_AVERAGE,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "logtime",
      key: "LOGTIME_SHOW_GOAL",
      label: "Show goal",
      desc: "Shows monthly goal progress and percentage.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_GOAL,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "logtime",
      key: "LOGTIME_SHOW_DAYS_MODE",
      label: "Day labels mode",
      desc: "Sets how day labels are shown.",
      kind: "radio-group",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_DAYS_MODE,
      options: [
        { label: "17/04", value: "date" },
        { label: "17/04 (2 days ago)", value: "both" },
        { label: "2 days ago", value: "days" },
      ],
      grid: false,
    },
    {
      feature: "logtime",
      key: "LOGTIME_SHOW_STREAK",
      label: "Show streak",
      desc: "Shows your current streak, best day, and best week in the Logtime header.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_STREAK,
      grid: true,
      colSpan: 1,
    },

    { feature: "logtime", label: "Emoji & Earnings", kind: "divider" },

    {
      feature: "logtime",
      key: "LOGTIME_SHOW_TACOS",
      label: "Show emoji",
      desc: "Shows an emoji for each unit of earnings.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_TACOS,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "logtime",
      key: "LOGTIME_SHOW_TOTAL_TACOS",
      label: "Header total",
      desc: "Shows the all-time emoji total next to the Logtime title.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.LOGTIME_SHOW_TOTAL_TACOS,
      grid: true,
      colSpan: 1,
      dependsOn: "LOGTIME_SHOW_TACOS",
    },
    {
      feature: "logtime",
      key: "LOGTIME_EMOJI",
      label: "Custom Emoji",
      desc: "Replaces 🌮 with your favorite emoji.",
      kind: "emoji",
      placeholder: "🌮🌮🌮",
      defaultValue: CONFIG_DEFAULT.LOGTIME_EMOJI,
      grid: true,
      colSpan: 1,
      dependsOn: "LOGTIME_SHOW_TACOS",
    },
    {
      feature: "logtime",
      key: "LOGTIME_EMOJI_DIVISOR",
      label: "Emoji Value",
      desc: "Earnings represented by one emoji.",
      kind: "number",
      defaultValue: CONFIG_DEFAULT.LOGTIME_EMOJI_DIVISOR,
      grid: true,
      colSpan: 1,
      dependsOn: "LOGTIME_SHOW_TACOS",
    },
    {
      feature: "logtime",
      key: "LOGTIME_EMOJI_RATE",
      label: "Hourly Earning",
      desc: "Earnings per hour of Logtime.",
      kind: "number",
      defaultValue: CONFIG_DEFAULT.LOGTIME_EMOJI_RATE,
      grid: true,
      colSpan: 1,
      dependsOn: "LOGTIME_SHOW_TACOS",
    },
    {
      feature: "logtime",
      key: "LOGTIME_MAX_EARNINGS",
      label: "Max Earnings",
      desc: "Monthly earnings cap. 0 disables it.",
      kind: "number",
      defaultValue: CONFIG_DEFAULT.LOGTIME_MAX_EARNINGS,
      grid: true,
      colSpan: 1,
      dependsOn: "LOGTIME_SHOW_TACOS",
    },
  ],
  appearance: [
    {
      feature: "appearance",
      subTab: "theme",
      key: "PROFILE_THEME_PRESET",
      label: "Theme",
      desc: "Pick a light or dark appearance, or set a theme per mode with Auto.",
      kind: "theme-accent",
      fullWidth: true,
      defaultValue: CONFIG_DEFAULT.PROFILE_THEME_PRESET,
      options: THEME_PRESET_OPTIONS,
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "GENERAL_FONT",
      label: "Intra font",
      desc: "Font applied to the whole Intra interface, including Better Intra.",
      kind: "font-preset",
      fullWidth: true,
      group: "fonts",
      groupLabel: "Fonts",
      defaultValue: CONFIG_DEFAULT.GENERAL_FONT,
      options: SANS_FONTS.map((f) => ({
        label: f.label,
        value: f.id,
        font: f.family,
      })),
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "GENERAL_FONT_FILE_NAME",
      label: "Imported font",
      desc: "Use a font file from your computer (.woff2, .woff, .ttf, .otf). Maximum 4 MB, stored locally only.",
      kind: "font-import",
      fullWidth: true,
      group: "fonts",
      groupFlex: 1,
      defaultValue: CONFIG_DEFAULT.GENERAL_FONT_FILE_NAME,
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "GENERAL_FONT_SCALE",
      label: "Font size",
      desc: "Scales all text across Intra and Better Intra. Lower it if the selected font feels too big.",
      kind: "font-scale",
      fullWidth: true,
      group: "fonts",
      groupInline: true,
      groupFlex: 1,
      defaultValue: CONFIG_DEFAULT.GENERAL_FONT_SCALE,
      options: [
        { label: "Aa", value: "80" },
        { label: "Aa", value: "90" },
        { label: "Aa", value: "100" },
        { label: "Aa", value: "110" },
        { label: "Aa", value: "125" },
      ],
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "LOGTIME_CALENDAR_COLOR",
      label: "Logtime calendar color",
      desc: "Accent color for the logtime calendar and profile card.",
      kind: "color",
      placeholder: "#00BCBA",
      defaultValue: CONFIG_DEFAULT.LOGTIME_CALENDAR_COLOR,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "LOGTIME_LABELS_COLOR",
      label: "Logtime labels color",
      desc: "Accent color used for logtime labels, totals, and calendar borders.",
      kind: "color",
      placeholder: "#26a641",
      defaultValue: CONFIG_DEFAULT.LOGTIME_LABELS_COLOR,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "appearance",
      subTab: "theme",
      key: "LOGTIME_RAINBOW_PALETTE",
      label: "Logtime rainbow colors",
      desc: "Gradient shown when you reach your monthly goal.",
      kind: "rainbow-palette",
      defaultValue: CONFIG_DEFAULT.LOGTIME_RAINBOW_PALETTE,
      options: Object.entries(RAINBOW_PALETTES).map(([id, p]) => ({
        value: id,
        label: p.label,
        color: p.colors.join(", "),
      })),
      grid: true,
      colSpan: 1,
    },
  ],
  profile: [
    {
      feature: "profile",
      label: "Dashboard",
      kind: "divider",
    },
    {
      feature: "profile",
      key: "PROFILE_CARD_ORDER",
      label: "Dashboard Cards Order",
      desc: "Drag to reorder dashboard cards; use the eye to hide them.",
      kind: "card-order",
      fullWidth: true,
      defaultValue: CONFIG_DEFAULT.PROFILE_CARD_ORDER,
    },
    {
      feature: "profile",
      key: "PROFILE_USE_CUSTOM_COLOR",
      label: "Use custom color on card",
      desc: "Applies the logtime calendar color to the profile card.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_USE_CUSTOM_COLOR,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      key: "PROFILE_USE_MODERN_INFO_CARD",
      label: "Modern info card",
      desc: "Replaces the native stats bar with sleek info badges.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_USE_MODERN_INFO_CARD,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      key: "PROFILE_LEVEL_NO_PADDING",
      label: "Hide leading zero on level",
      desc: `Drops the leading zero on single-digit levels and shows the number a little bigger, so "03" reads as "3".`,
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_LEVEL_NO_PADDING,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      label: "Achievements",
      kind: "divider",
    },
    {
      feature: "profile",
      key: "PROFILE_SHOW_ACHIEVEMENTS",
      label: "Show all achievements",
      desc: "Replaces the native achievements card with a scrollable list of all achievements.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_SHOW_ACHIEVEMENTS,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      label: "Projects",
      kind: "divider",
    },
    {
      feature: "profile",
      key: "PROFILE_SHOW_MARKS",
      label: "Show past marks",
      desc: "Adds completed project marks to the Projects card.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_SHOW_MARKS,
      grid: true,
      colSpan: 1,
      requiresCloud: true,
    },
    {
      feature: "profile",
      key: "PROFILE_MARKS_SORT_ORDER",
      label: "Marks sort order",
      desc: "Sorts completed projects by date.",
      kind: "select",
      defaultValue: CONFIG_DEFAULT.PROFILE_MARKS_SORT_ORDER,
      options: [
        { label: "Newest first", value: "newest_first" },
        { label: "Oldest first", value: "oldest_first" },
      ],
      grid: true,
      colSpan: 1,
      dependsOn: "PROFILE_SHOW_MARKS",
      requiresCloud: true,
    },
    {
      feature: "profile",
      key: "PROFILE_PROJECTS_SORT",
      label: "Projects sort",
      desc: "Adds a sort dropdown to the Marks list on user profiles.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_PROJECTS_SORT,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      key: "PROFILE_MARKS_SHOW_REAL_DATE",
      label: "Enhance marks display",
      desc: `Replaces relative dates with absolute dates (e.g. "19/06/26 11:13") on other users' profiles.`,
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.PROFILE_MARKS_SHOW_REAL_DATE,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "profile",
      label: "Events",
      kind: "divider",
    },
    {
      feature: "profile",
      key: "PROFILE_EVENT_TYPE_FILTER",
      label: "Event visibility",
      desc: "Choose which types of events you want to see.",
      kind: "radio-group",
      defaultValue: CONFIG_DEFAULT.PROFILE_EVENT_TYPE_FILTER,
      options: [],
    },
  ],
  shortcuts: [
    { feature: "shortcuts", label: "Links", kind: "divider" },
    {
      feature: "shortcuts",
      key: "SHORTCUTS_LINKS",
      label: "",
      kind: "shortcuts",
      fullWidth: true,
    },
    { feature: "shortcuts", label: "Layout", kind: "divider" },
    {
      feature: "shortcuts",
      key: "SHORTCUTS_HIDE_IMPORTANT_LINKS",
      label: "Hide important links",
      desc: "Hides Intra's default important links, whether or not you have shortcuts.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.SHORTCUTS_HIDE_IMPORTANT_LINKS,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "shortcuts",
      key: "SHORTCUTS_ALIGNMENT",
      label: "Shortcuts alignment",
      desc: "Aligns shortcuts left, center, or right when important links are hidden.",
      kind: "select",
      defaultValue: CONFIG_DEFAULT.SHORTCUTS_ALIGNMENT,
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
      ] as const,
      dependsOn: "SHORTCUTS_HIDE_IMPORTANT_LINKS",
      grid: true,
      colSpan: 2,
    },
  ],
  notifications: [
    {
      feature: "notifications",
      label: "Mobile",
      desc: "Install the mobile PWA for push notifications, dashboard, friends and clusters.",
      kind: "notifications-panel",
      fullWidth: true,
    },
  ],
  extras: [
    { feature: "extras", label: "Features", kind: "divider" },
    {
      feature: "extras",
      label: "",
      kind: "feature-cards",
      fullWidth: true,
      options: [
        {
          label: "Subject tracker",
          value: "SUBJECT_TRACKER_ENABLED",
          color: "warning",
          big: true,
          desc: "Shows a badge on project pages with the subject's latest update date, read from the subject file.",
        },
        {
          label: "Friends widget",
          value: "SHOW_FRIENDS_WIDGET",
          color: "success",
          big: true,
          desc: "Adds the friends button and widget to your profile page.",
          subToggle: {
            label: "Show custom avatars in friends",
            value: "SHOW_CUSTOM_AVATARS_IN_FRIENDS",
            desc: "Shows friends' custom profile pictures instead of 42 avatars when available.",
            dependsOn: "SHOW_FRIENDS_WIDGET",
          },
        },
        {
          label: "Pending evaluations",
          value: "PROFILE_SHOW_EVALUATIONS",
          color: "primary",
          big: true,
          desc: "Organizes the pending evaluations card into Evaluator and Evaluated sections.",
        },
        {
          label: "Thursday Roulette",
          value: "PROFILE_SHOW_ROULETTE",
          color: "info",
          big: true,
          desc: "Adds a card with roulette wins, points, and next draw countdown.",
          requiresCloud: true,
          subToggle: {
            label: "Show roulette history",
            value: "PROFILE_SHOW_ROULETTE_HISTORY",
            desc: "Displays the full timeline of past roulette wins inside the card.",
            dependsOn: "PROFILE_SHOW_ROULETTE",
            requiresCloud: true,
          },
        },
        {
          label: "V2 deadline style",
          value: "PROFILE_V2_BLACKHOLE",
          color: "secondary",
          big: true,
          desc: "Replaces the blackhole card with the old V2 style: the milestone deadline date instead of the pace and rounds.",
          subToggle: {
            label: "Show days left",
            value: "PROFILE_BLACKHOLE_SHOW_COUNTDOWN",
            desc: 'Shows the remaining days under the date (e.g. "28 days left").',
            dependsOn: "PROFILE_V2_BLACKHOLE",
          },
        },
      ],
    },
  ],
  calendar: [
    {
      feature: "calendar",
      label: "Calendar Sync",
      desc: "Add a private feed of your 42 events to your calendar app.",
      kind: "calendar-panel",
      fullWidth: true,
    },
  ],
  account: [],
  about: [
    {
      feature: "about",
      label: "",
      kind: "about",
      fullWidth: true,
    },
  ],
  advanced: [
    { feature: "advanced", label: "Behavior", kind: "divider" },
    {
      feature: "advanced",
      key: "ADVANCED_OPEN_LINKS_NEW_TAB",
      label: "Open links in new tab",
      desc: "Opens links in a new tab instead of the current one.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.ADVANCED_OPEN_LINKS_NEW_TAB,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      key: "DISABLE_ANIMATIONS",
      label: "Disable animations",
      desc: "Removes transition effects across all Better Intra features.",
      kind: "toggle",
      defaultValue: CONFIG_DEFAULT.DISABLE_ANIMATIONS,
      grid: true,
      colSpan: 1,
    },
    { feature: "advanced", label: "Maintenance", kind: "divider" },
    {
      feature: "advanced",
      label: "Auto-detected campus",
      desc: "Your campus, detected automatically via the 42 API.",
      kind: "campus-info",
      fullWidth: false,
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      label: "Backup & Restore",
      desc: "Export or import your Better Intra settings as a JSON file.",
      kind: "action",
      actionType: "backup",
      actionLabel: "Backup",
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      label: "Better Intra v2 beta",
      desc: "Join the v2 beta to test the restyled sidebar, profile, projects and shop pages.",
      kind: "action",
      actionType: "join-beta",
      actionLabel: "Join beta",
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      label: "Welcome screen",
      desc: "Replay the first-run setup and the guided tour of the sidebar buttons.",
      kind: "action",
      actionType: "welcome",
      actionLabel: "Show welcome",
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      label: "Guided tour",
      desc: "Highlights the buttons Better Intra adds to the Intra page.",
      kind: "action",
      actionType: "tour",
      actionLabel: "Show tour",
      grid: true,
      colSpan: 1,
    },
    {
      feature: "advanced",
      label: "Reload campus config",
      desc: "Clears the cached campus/cluster configuration and re-fetches it.",
      kind: "action",
      actionType: "reload-campus",
      actionLabel: "Reload",
      grid: true,
      colSpan: 1,
    },
    { feature: "advanced", label: "Danger zone", kind: "divider" },
    {
      feature: "advanced",
      label: "Reset all data",
      desc: "Clear all Better Intra settings and start fresh. This cannot be undone.",
      kind: "action",
      actionType: "reset",
      actionLabel: "Reset",
    },
  ],
};
