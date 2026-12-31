import { render } from "lit-html";
import { WORKER_URL, workerFetch } from "../../utils/worker.ts";
import { getConfig, getConfigMany } from "../../config.ts";
import { adoptShadowStyles } from "../../utils/shadow-styles.ts";
import { resolveRainbowColors } from "./rainbow-presets.ts";
import { hashLogin } from "../../utils/crypto.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import {
  findLogtimeMount,
  hideOldLogtime,
  setupScrollHandlers,
} from "./dom.ts";
import {
  CALENDAR_VIEWS,
  renderContainer,
  renderHeaderContent,
  renderMonthCard,
  renderLoadMoreCard,
  renderYearLabel,
} from "./render.ts";
import { renderCompactMonthGroup, MonthEntry, chunkMonths } from "./compact.ts";
import { renderHeatmapCard } from "./heatmap.ts";
import { computeStreak } from "./streak.ts";
import { closeStreakPopover } from "./streak-popover.ts";
import { getLastSeenFormatted, limit } from "./utils.ts";
import {
  getEffectiveTheme,
  getIsLight,
  THEMES,
} from "../profile/theme/theme-manager.ts";
import { isBetaV2Active } from "../beta/features.ts";
import { bindTooltips } from "../../utils/tooltip.ts";
import { intrapyFetch } from "../../utils/intrapy.ts";
import { syncCalendarIcs } from "../calendar/calendar-sync.ts";

export interface CalendarEvent {
  id: number;
  name: string;
  kind: string;
  begin_at: string;
  end_at: string;
  location: string;
  description?: string;
  nbr_subscribers?: number;
  max_subscribers?: number | null;
  is_subscribed: boolean;
}

export type EventsByDate = Record<string, CalendarEvent[]>;

const historyCache = new Map<string, Record<string, number>>();
const fetchPromiseMap = new Map<string, Promise<void>>();

let loadMoreLogin: string | null = null;
let loadMoreBefore: string | undefined;
let loadMoreLoading = false;
let restoreScrollLeft = -1;
let skipScroll = false;
let viewOverflow = false;
let headerResizeObserver: ResizeObserver | null = null;
/** Events from the last full render, reused by view/settings re-renders. */
let lastEventsByDate: EventsByDate | undefined;

function extractLoginFromPath(): string | null {
  const m = location.pathname.match(/^\/users\/([^/]+)/);
  return m ? m[1] : null;
}

async function fetchHistoricalLogtime(
  login: string,
  before?: string,
): Promise<void> {
  if (historyCache.has(login)) return;
  if (fetchPromiseMap.has(login)) {
    await fetchPromiseMap.get(login);
    return;
  }

  const promise = (async () => {
    try {
      const cloudLogin = await getConfig("CLOUD_LOGIN");
      const sessionToken = await getConfig("CLOUD_TOKEN");
      if (!cloudLogin || !sessionToken) {
        historyCache.set(login, {});
        return;
      }

      const hashed = await hashLogin(cloudLogin);
      let path = `/api/v1/private/logtime/history?login=${encodeURIComponent(hashed)}&user=${encodeURIComponent(login)}`;
      if (before) path += `&before=${encodeURIComponent(before)}`;

      const res = await workerFetch(path, { token: sessionToken });
      if (res.ok) {
        const data = await res.json();
        if (data.days) {
          historyCache.set(login, data.days as Record<string, number>);
          return;
        }
      }
    } catch {}

    historyCache.set(login, {});
  })();

  fetchPromiseMap.set(login, promise);
  await promise;
  fetchPromiseMap.delete(login);
}

function mergeHistoryWithHook(
  hookData: Record<string, string>,
  login: string,
): Record<string, string> {
  const merged: Record<string, string> = {};
  const history = historyCache.get(login);

  if (history) {
    for (const [date, secs] of Object.entries(history)) {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      const s = secs % 60;
      merged[date] =
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
  }

  for (const [date, time] of Object.entries(hookData)) {
    merged[date] = time;
  }

  return merged;
}

const getConfigs = async () => {
  const c = await getConfigMany([
    "LOGTIME_GOAL_HOURS",
    "LOGTIME_SHOW_AVERAGE",
    "LOGTIME_SHOW_GOAL",
    "LOGTIME_SHOW_TACOS",
    "LOGTIME_SHOW_TOTAL_TACOS",
    "LOGTIME_EMOJI",
    "LOGTIME_EMOJI_DIVISOR",
    "LOGTIME_EMOJI_RATE",
    "LOGTIME_SHOW_DAYS_MODE",
    "LOGTIME_CALENDAR_COLOR",
    "LOGTIME_LABELS_COLOR",
    "LOGTIME_RAINBOW_PALETTE",
    "DISABLE_ANIMATIONS",
    "LOGTIME_MAX_EARNINGS",
    "LOGTIME_CALENDAR_VIEW",
    "LOGTIME_SHOW_STREAK",
    "GENERAL_FONT_SCALE",
  ] as const);
  return {
    goal_hours: c.LOGTIME_GOAL_HOURS,
    show_average: c.LOGTIME_SHOW_AVERAGE,
    show_goal: c.LOGTIME_SHOW_GOAL,
    show_tacos: c.LOGTIME_SHOW_TACOS,
    show_total_tacos: c.LOGTIME_SHOW_TOTAL_TACOS,
    emoji: limit(c.LOGTIME_EMOJI),
    divisor: c.LOGTIME_EMOJI_DIVISOR,
    rate: c.LOGTIME_EMOJI_RATE,
    show_days_mode: c.LOGTIME_SHOW_DAYS_MODE,
    calendar_color: c.LOGTIME_CALENDAR_COLOR,
    labels_color: c.LOGTIME_LABELS_COLOR,
    rainbow_colors: resolveRainbowColors(c.LOGTIME_RAINBOW_PALETTE),
    disable_animations: c.DISABLE_ANIMATIONS,
    max_earnings: c.LOGTIME_MAX_EARNINGS,
    calendar_view: CALENDAR_VIEWS.some(
      (view) => view.id === c.LOGTIME_CALENDAR_VIEW,
    )
      ? c.LOGTIME_CALENDAR_VIEW
      : "normal",
    show_streak: c.LOGTIME_SHOW_STREAK,
    font_scale: c.GENERAL_FONT_SCALE,
  };
};

export type LogtimeConfig = Awaited<ReturnType<typeof getConfigs>>;

let isLoaded = false;
let CONFIG: LogtimeConfig;
export let lastStats: Record<string, string> | null = null;
let currentTheme = "light";
let primaryColor = "hsl(199 89% 48%)";
let primaryContent = "hsl(0 0% 100%)";
let scrollHandlersCleanup: (() => void) | null = null;
let heatmapScrollHandler: ((e: Event) => void) | null = null;
let heatmapScrollFrame: number | null = null;

function isOwnProfile(): boolean {
  return (
    IS_PROFILE_V3 && location.pathname === "/"
  );
}

function groupEventsByDate(
  events: CalendarEvent[],
): Record<string, CalendarEvent[]> {
  const byDate: Record<string, CalendarEvent[]> = {};
  for (const ev of events) {
    const iso = ev.begin_at.endsWith("Z") ? ev.begin_at : ev.begin_at + "Z";
    const d = new Date(iso);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!byDate[dateKey]) byDate[dateKey] = [];
    byDate[dateKey].push(ev);
  }
  return byDate;
}

async function fetchEvents(): Promise<Record<string, CalendarEvent[]>> {
  try {
    const token = sessionStorage.getItem("ft_intrapy_token");
    if (!token) return {};
    const data = await intrapyFetch<Record<string, CalendarEvent>>(
      "/api/v1/users/me/events",
      token,
    );
    if (!data) return {};
    return groupEventsByDate(Object.values(data));
  } catch {
    return {};
  }
}

const HEADER_OVERFLOW_TOLERANCE = 2;

export function measureHeaderOverflow(root: ShadowRoot): boolean {
  const header = root.querySelector<HTMLElement>(".lt-header");
  if (!header || header.clientWidth === 0) return false;

  const widthOf = (el: Element | null | undefined): number =>
    el?.getBoundingClientRect().width ?? 0;

  const titleWidth = widthOf(header.querySelector(".lt-title"));
  const tacosWidth = widthOf(header.querySelector(".lt-tacos-badge"));
  const joinWidth = widthOf(header.querySelector(".lt-view-join"));
  const activeWidth = widthOf(header.querySelector(".lt-active-badge"));
  const gaps = 24;
  const needed = titleWidth + tacosWidth + joinWidth + activeWidth + gaps;
  return needed - header.clientWidth > HEADER_OVERFLOW_TOLERANCE;
}

/**
 * Swap an overflowing long month name for its short form ("September" →
 * "Sep"). Ellipsis in the stylesheet remains the last-resort fallback.
 */
function monthNameAvailableWidth(el: HTMLElement): number {
  const header = el.closest<HTMLElement>(".lt-month-header");
  if (!header) return el.clientWidth;
  const badge = header.querySelector<HTMLElement>(".lt-month-badge");
  if (!badge) return el.clientWidth;
  const style = getComputedStyle(header);
  const gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 0;
  return Math.max(
    0,
    header.clientWidth - badge.getBoundingClientRect().width - gap,
  );
}

function monthNameOverflows(el: HTMLElement, full: string): boolean {
  const available = monthNameAvailableWidth(el);
  if (available <= 0) return true;
  if (el.scrollWidth > el.clientWidth + 1) return true;

  // scrollWidth misses the overflow in some engines once text-overflow
  // ellipsis is in play, so measure the laid-out text range itself. Take the
  // widest of the range and canvas measurements against the space left next
  // to the badge.
  let measured = el.scrollWidth;
  if (typeof document.createRange === "function") {
    const range = document.createRange();
    range.selectNodeContents(el);
    if (typeof range.getBoundingClientRect === "function") {
      measured = Math.max(measured, range.getBoundingClientRect().width);
    }
  }

  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) {
    const style = getComputedStyle(el);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    measured = Math.max(measured, ctx.measureText(full).width);
  }
  return measured > available + 1;
}

function fitMonthName(el: HTMLElement): void {
  const full = el.dataset.monthFull;
  const short = el.dataset.monthShort;
  if (!full || !short) return;
  if (el.dataset.monthForceShort === "true") {
    if (el.textContent !== short) el.textContent = short;
    return;
  }
  if (el.textContent !== full) el.textContent = full;
  if (monthNameOverflows(el, full)) el.textContent = short;
}

export function fitMonthNames(root: ParentNode): void {
  root
    .querySelectorAll<HTMLElement>(".lt-month-name")
    .forEach((el) => fitMonthName(el));
}

let monthFitResize: (() => void) | null = null;
let monthHeaderObserver: ResizeObserver | null = null;
let monthFontListenerAttached = false;

function refitMonthNamesInShadow(): void {
  const shadow = document.getElementById(
    "logtime-shadow-wrapper",
  )?.shadowRoot;
  if (shadow) fitMonthNames(shadow);
}

function ensureMonthFontListener(): void {
  if (monthFontListenerAttached || typeof document.fonts === "undefined")
    return;
  monthFontListenerAttached = true;
  document.fonts.addEventListener("loadingdone", refitMonthNamesInShadow);
}

function wireMonthNameFitting(
  root: ParentNode,
  sharedStylesReady?: Promise<void>,
): void {
  fitMonthNames(root);
  requestAnimationFrame(() => fitMonthNames(root));
  void document.fonts?.ready.then(() => fitMonthNames(root));
  void sharedStylesReady?.then(() => fitMonthNames(root));
  ensureMonthFontListener();

  // Cards can be measured before they are laid out (e.g. older months added
  // while the slider is off-screen). Re-fit as soon as each header or its
  // badge gets a real size; observing the badge catches late CSS/font changes
  // that widen it without changing the header box.
  monthHeaderObserver?.disconnect();
  monthHeaderObserver = null;
  if (typeof ResizeObserver !== "undefined") {
    monthHeaderObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const target = entry.target;
        const header =
          target instanceof HTMLElement &&
          target.classList.contains("lt-month-header")
            ? target
            : target.parentElement?.closest<HTMLElement>(".lt-month-header");
        const name = header?.querySelector<HTMLElement>(".lt-month-name");
        if (name) fitMonthName(name);
      }
    });
    root
      .querySelectorAll<HTMLElement>(".lt-month-header, .lt-month-badge")
      .forEach((el) => monthHeaderObserver!.observe(el));
  }

  if (monthFitResize) return;
  monthFitResize = refitMonthNamesInShadow;
  window.addEventListener("resize", monthFitResize, { passive: true });
}

chrome.storage.onChanged?.addListener((changes, area) => {
  if (area !== "local" || !changes.GENERAL_FONT_SCALE) return;
  const root = document.getElementById("logtime-shadow-wrapper")?.shadowRoot;
  if (!root) return;
  const scale = Number(changes.GENERAL_FONT_SCALE.newValue);
  if (CONFIG) CONFIG.font_scale = scale;
  const forceShort = Number.isFinite(scale) && scale > 100;
  root.querySelectorAll<HTMLElement>(".lt-month-name").forEach((el) => {
    el.dataset.monthForceShort = forceShort ? "true" : "false";
  });
  requestAnimationFrame(() => fitMonthNames(root));
});

function wireHeaderOverflow(shadowHost: HTMLElement) {
  if (headerResizeObserver) {
    headerResizeObserver.disconnect();
    headerResizeObserver = null;
  }
  const root = shadowHost.shadowRoot;
  const header = root?.querySelector<HTMLElement>(".lt-header");
  if (!root || !header) return;

  headerResizeObserver = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      const overflowing = measureHeaderOverflow(root);
      if (overflowing === viewOverflow) return;
      viewOverflow = overflowing;
      if (lastStats) renderLogtime(lastStats);
    });
  });
  headerResizeObserver.observe(header);
}

function makeLoadOlderHandler(
  login: string,
  before: string | undefined,
  stats: Record<string, string>,
  eventsByDate?: EventsByDate,
): () => Promise<void> {
  return async () => {
    loadMoreLoading = true;
    const host = document.getElementById("logtime-shadow-wrapper");
    const root = host?.shadowRoot;
    const sw = root?.querySelector(".log-slider-fixed") as HTMLElement | null;
    const hookMonth = before?.slice(0, 7);
    let anchor = hookMonth
      ? (root?.querySelector(
          `[data-month="${hookMonth}"]`,
        ) as HTMLElement | null)
      : null;
    if (anchor && !anchor.classList.contains("month-card")) {
      anchor = anchor.closest(".month-card") as HTMLElement | null;
    }
    const anchorOffset = anchor ? anchor.offsetLeft : 0;
    const savedScroll = sw ? sw.scrollLeft : 0;

    restoreScrollLeft = savedScroll;
    renderLogtime(stats, eventsByDate);

    await fetchHistoricalLogtime(login, before);
    loadMoreLogin = null;
    loadMoreBefore = undefined;
    loadMoreLoading = false;

    const merged = mergeHistoryWithHook(stats, login);
    skipScroll = true;
    renderLogtime(merged, eventsByDate);

    let newAnchor = root?.querySelector(
      `[data-month="${hookMonth}"]`,
    ) as HTMLElement | null;
    if (newAnchor && !newAnchor.classList.contains("month-card")) {
      newAnchor = newAnchor.closest(".month-card") as HTMLElement | null;
    }
    const shift = (newAnchor?.offsetLeft ?? anchorOffset) - anchorOffset;
    const newSw = root?.querySelector(
      ".log-slider-fixed",
    ) as HTMLElement | null;
    if (newSw) {
      requestAnimationFrame(() => {
        newSw.scrollLeft = Math.max(0, savedScroll + shift);
        // The prepended cards are laid out at their final position now; make
        // sure their month labels are fitted without waiting for another pass.
        if (root) fitMonthNames(root);
      });
    }
  };
}

function renderLogtime(
  stats: Record<string, string>,
  eventsByDate?: Record<string, CalendarEvent[]>,
): void {
  if (!stats || !CONFIG) return;
  closeStreakPopover();
  lastStats = stats;
  if (eventsByDate !== undefined) lastEventsByDate = eventsByDate;
  const events = eventsByDate ?? lastEventsByDate;
  // Let other modules (tracker badge) react to the *current* stats: a plain
  // 42_LOGTIME_DATA listener would run before this assignment and read the
  // previous value.
  document.dispatchEvent(new CustomEvent("42_LOGTIME_RENDERED"));

  const byMonth: Record<string, Record<string, number>> = {};
  Object.keys(stats)
    .sort()
    .forEach((d) => {
      const ym = d.slice(0, 7);
      if (!byMonth[ym]) byMonth[ym] = {};
      const [h = 0, m = 0, s = 0] = (stats[d] || "00:00:00")
        .split(":")
        .map(Number);
      byMonth[ym][d] = h * 3600 + m * 60 + s;
    });

  const monthKeys = Object.keys(byMonth).sort();

  const loadOlder = loadMoreLogin
    ? makeLoadOlderHandler(loadMoreLogin, loadMoreBefore, stats, events)
    : null;

  const monthCards: ReturnType<
    | typeof renderMonthCard
    | typeof renderYearLabel
    | typeof renderCompactMonthGroup
    | typeof renderHeatmapCard
  >[] = [];

  if (CONFIG.calendar_view === "heatmap") {
    monthCards.push(renderHeatmapCard(stats, CONFIG));
  } else if (CONFIG.calendar_view === "compact" && monthKeys.length > 1) {
    const lastYm = monthKeys[monthKeys.length - 1];
    const pastMonthEntries: MonthEntry[] = monthKeys
      .slice(0, -1)
      .map((ym) => ({ ym, data: byMonth[ym] }));

    const sections: { year: string; months: MonthEntry[] }[] = [];
    if (pastMonthEntries.length > 0) {
      let cy = pastMonthEntries[0].ym.slice(0, 4);
      let cm: MonthEntry[] = [];
      for (const entry of pastMonthEntries) {
        const yr = entry.ym.slice(0, 4);
        if (yr !== cy) {
          sections.push({ year: cy, months: cm });
          cy = yr;
          cm = [];
        }
        cm.push(entry);
      }
      sections.push({ year: cy, months: cm });
    }

    // Build flat list of all groups with year info
    const allGroups: {
      group: MonthEntry[];
      year: string;
      isFirstInYear: boolean;
    }[] = [];
    for (let si = 0; si < sections.length; si++) {
      const sec = sections[si];
      const groups = chunkMonths(sec.months);
      for (let gi = 0; gi < groups.length; gi++) {
        allGroups.push({
          group: groups[gi],
          year: sec.year,
          isFirstInYear: gi === 0 && si > 0,
        });
      }
    }

    // Fix trailing singleton: if last group is alone, merge with previous
    if (
      allGroups.length >= 2 &&
      allGroups[allGroups.length - 1].group.length === 1
    ) {
      const merged = [
        ...allGroups[allGroups.length - 2].group,
        ...allGroups[allGroups.length - 1].group,
      ];
      const reChunked = chunkMonths(merged);
      allGroups.splice(allGroups.length - 2, 2);
      for (const g of reChunked) {
        allGroups.push({
          group: g,
          year:
            allGroups.length > 0
              ? allGroups[allGroups.length - 1].year
              : sections[0].year,
          isFirstInYear: false,
        });
      }
    }

    // Render with year labels interspersed
    for (const g of allGroups) {
      if (g.isFirstInYear) {
        monthCards.push(renderYearLabel(g.year));
      }
      monthCards.push(renderCompactMonthGroup(g.group, CONFIG));
    }

    monthCards.push(
      renderMonthCard(lastYm, byMonth[lastYm], true, CONFIG, events),
    );
  } else {
    let prevYear = "";
    for (const ym of monthKeys) {
      const year = ym.slice(0, 4);
      if (year !== prevYear && prevYear !== "") {
        monthCards.push(renderYearLabel(year));
      }
      prevYear = year;
      monthCards.push(
        renderMonthCard(
          ym,
          byMonth[ym],
          ym === monthKeys[monthKeys.length - 1],
          CONFIG,
          events,
        ),
      );
    }
  }

  if (loadOlder && monthCards.length > 0) {
    monthCards.unshift(renderLoadMoreCard(loadOlder, loadMoreLoading));
  }

  const lastSeenValue = getLastSeenFormatted(stats, CONFIG.show_days_mode);
  const streak = computeStreak(stats);
  const handleViewChange = async (value: string) => {
    await chrome.storage.local.set({ LOGTIME_CALENDAR_VIEW: value });
    CONFIG.calendar_view = value;
    if (lastStats) renderLogtime(lastStats);
  };
  const header = renderHeaderContent(
    lastSeenValue,
    byMonth,
    CONFIG,
    CONFIG.calendar_view,
    handleViewChange,
    primaryColor,
    primaryContent,
    viewOverflow,
    streak,
  );

  let shadowHost = document.getElementById("logtime-shadow-wrapper");
  if (!shadowHost) {
    shadowHost = document.createElement("div");
    shadowHost.id = "logtime-shadow-wrapper";
    const mount = findLogtimeMount();
    if (mount) mount.prepend(shadowHost);
    shadowHost.attachShadow({ mode: "open" });
  }
  if (shadowHost.shadowRoot) bindTooltips(shadowHost.shadowRoot, getIsLight);
  hideOldLogtime();

  render(
    renderContainer(header, monthCards, currentTheme, CONFIG, betaV2Active),
    shadowHost.shadowRoot!,
  );
  const sharedStylesReady = adoptShadowStyles(shadowHost.shadowRoot!);
  wireMonthNameFitting(shadowHost.shadowRoot!, sharedStylesReady);
  wireHeaderOverflow(shadowHost);

  const scrollWrapper = shadowHost.shadowRoot!.querySelector(
    ".log-slider-fixed",
  ) as HTMLElement;
  // A previous heatmap handler closes over its (now detached) scroll wrapper:
  // drop it on every view change so that tree can be collected.
  heatmapScrollHandler = null;
  if (heatmapScrollFrame !== null) {
    cancelAnimationFrame(heatmapScrollFrame);
    heatmapScrollFrame = null;
  }
  if (scrollWrapper) {
    if (scrollHandlersCleanup) {
      scrollHandlersCleanup();
      scrollHandlersCleanup = null;
    }
    scrollHandlersCleanup = setupScrollHandlers(scrollWrapper);

    if (CONFIG.calendar_view === "heatmap") {
      const yearLabel = shadowHost.shadowRoot!.getElementById(
        "heatmap-sticky-year",
      );
      // One layout pass per render instead of two rect reads per column on
      // every scroll event (a year can hold ~365 columns).
      const root = shadowHost.shadowRoot!;
      const contentLeft =
        scrollWrapper.getBoundingClientRect().left - scrollWrapper.scrollLeft;
      const spans: { year: string; right: number }[] = [];
      for (const col of root.querySelectorAll<HTMLElement>(".heatmap-column")) {
        const year = col.dataset.year;
        if (!year) continue;
        const rect = col.getBoundingClientRect();
        spans.push({ year, right: rect.right - contentLeft });
      }

      const updateYear = () => {
        heatmapScrollFrame = null;
        if (!yearLabel) return;
        const marker = scrollWrapper.scrollLeft + 50;
        let year = "";
        for (const span of spans) {
          if (span.right > marker) {
            year = span.year;
            break;
          }
        }
        if (!year && spans.length > 0) year = spans[spans.length - 1].year;
        if (year && yearLabel.textContent !== year) yearLabel.textContent = year;
      };
      const handleYearScroll = () => {
        if (heatmapScrollFrame !== null) return;
        heatmapScrollFrame = requestAnimationFrame(updateYear);
      };
      heatmapScrollHandler = handleYearScroll;
      scrollWrapper.addEventListener("scroll", handleYearScroll, {
        passive: true,
      });
      updateYear();
    }
    if (skipScroll) {
      skipScroll = false;
    } else if (restoreScrollLeft >= 0) {
      const target = restoreScrollLeft;
      restoreScrollLeft = -1;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollWrapper.scrollLeft = target;
        });
      });
    } else {
      const scrollToLatest = () => {
        scrollWrapper.scrollLeft =
          scrollWrapper.scrollWidth - scrollWrapper.clientWidth;
      };
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToLatest);
      });
      window.addEventListener("load", scrollToLatest, { once: true });
      setTimeout(scrollToLatest, 100);
    }
  }
}

function isProfileV3TargetPage() {
  return (
    IS_PROFILE_V3 &&
    (location.pathname === "/" || /^\/users\/[^/]+\/?$/.test(location.pathname))
  );
}

function installFetchHook() {
  document.addEventListener("42_LOGTIME_DATA", async (event: Event) => {
    const raw = (event as CustomEvent<Record<string, string>>).detail;
    if (!raw || typeof raw !== "object") return;

    // Keep only "YYYY-MM-DD": "HH:MM:SS" entries. An error payload such as
    // {"error": "..."} used to reach renderLogtime, throw on an invalid date
    // and poison lastStats for every later re-render.
    const detail: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === "string") detail[k] = v;
    }
    if (Object.keys(detail).length === 0) return;

    const hookDates = Object.keys(detail).sort();
    const before =
      hookDates.length > 0 ? hookDates[hookDates.length - 1] : undefined;

    if (isOwnProfile()) {
      const cloudLogin = await getConfig("CLOUD_LOGIN");
      if (cloudLogin) {
        const hasHistory = historyCache.has(cloudLogin);
        if (!hasHistory) {
          loadMoreLogin = cloudLogin;
          loadMoreBefore = before;
        }
        const stats = hasHistory
          ? mergeHistoryWithHook(detail, cloudLogin)
          : detail;
        renderLogtime(stats);

        fetchEvents().then((events) => {
          renderLogtime(lastStats || detail, events);

          const flatEvents = Object.values(events).flat();
          const subscribed = flatEvents.filter((e) => e.is_subscribed);
          if (subscribed.length > 0) {
            syncCalendarIcs(subscribed);
          }
        });
        return;
      }
    }

    const targetLogin = extractLoginFromPath();
    if (targetLogin) {
      const hasHistory = historyCache.has(targetLogin);
      if (!hasHistory) {
        loadMoreLogin = targetLogin;
        loadMoreBefore = before;
      }
      const stats = hasHistory
        ? mergeHistoryWithHook(detail, targetLogin)
        : detail;
      // Events are only fetched for the authenticated profile; never leak the
      // previous profile's event markers onto another user's calendar.
      lastEventsByDate = undefined;
      renderLogtime(stats);
      return;
    }

    lastEventsByDate = undefined;
    renderLogtime(detail);
  });
}

export function applyPublicLogtimeSettings(logtime: {
  calendarColor?: string;
  labelsColor?: string;
  emoji?: string;
  emojiDivisor?: string | number;
  emojiRate?: string | number;
  rainbowPalette?: string;
}) {
  if (!isLoaded || !logtime) return;

  // These values belong to the viewed user and are interpolated into <style>
  // text: only accept plain hex colours and finite, positive numbers.
  const isHex = (v: unknown): v is string =>
    typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v.trim());
  const positive = (v: unknown, fallback: number): number => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };

  CONFIG.calendar_color = isHex(logtime.calendarColor)
    ? logtime.calendarColor.trim()
    : CONFIG.calendar_color;
  CONFIG.labels_color = isHex(logtime.labelsColor)
    ? logtime.labelsColor.trim()
    : CONFIG.labels_color;
  CONFIG.emoji = logtime.emoji ? limit(logtime.emoji) : CONFIG.emoji;
  CONFIG.divisor =
    logtime.emojiDivisor !== undefined
      ? positive(logtime.emojiDivisor, CONFIG.divisor)
      : CONFIG.divisor;
  CONFIG.rate =
    logtime.emojiRate !== undefined
      ? positive(logtime.emojiRate, CONFIG.rate)
      : CONFIG.rate;
  if (logtime.rainbowPalette !== undefined) {
    CONFIG.rainbow_colors = resolveRainbowColors(logtime.rainbowPalette);
  }

  if (lastStats) {
    renderLogtime(lastStats);
  }
}

let initPromise: Promise<void> | null = null;
let betaV2Active = false;
let hookInstalled = false;

export function initLogtime(): Promise<void> {
  if (isLoaded) return Promise.resolve();
  if (initPromise) return initPromise;
  initPromise = (async () => {
    CONFIG = await getConfigs();
    betaV2Active = await isBetaV2Active();
    currentTheme = await getEffectiveTheme();
    const presetKey = await getConfig("PROFILE_THEME_PRESET");
    const preset = THEMES[presetKey] ?? THEMES["dark"];
    primaryColor = `hsl(${preset.primary})`;
    primaryContent = `hsl(${preset.primaryForeground})`;

    // isLoaded stays false on non-target pages, so init can legitimately run
    // again later: never install the data listener twice.
    if (!hookInstalled) {
      installFetchHook();
      hookInstalled = true;
    }

    if (isProfileV3TargetPage()) {
      isLoaded = true;
    }
    // The page may have fetched /locations_stats before this listener existed
    // (the hook runs at document_start, we run after DOMContentLoaded and
    // several storage reads). Ask the hook to replay the last payload.
    document.dispatchEvent(new CustomEvent("42_LOGTIME_REQUEST"));
  })().finally(() => {
    initPromise = null;
  });
  return initPromise;
}
