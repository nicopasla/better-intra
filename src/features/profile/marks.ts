import { html, render } from "lit-html";
import { WORKER_URL, workerFetch } from "../../utils/worker.ts";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { getConfig } from "../../config.ts";
import { getCloudLogin } from "../account/account.ts";
import { hashLogin } from "../../utils/crypto.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import { parseIntraDate } from "../../utils/dates.ts";
import { intrapyFetch, waitForIntrapyToken } from "../../utils/intrapy.ts";
import { INTRA_FONT } from "../logtime/constants.ts";
import { adoptSharedStyles } from "../../utils/shadow-styles.ts";
import { getEffectiveTheme } from "./theme/theme-manager.ts";
import CHECK_SVG from "../../assets/svg/check.svg?raw";
import X_SVG from "../../assets/svg/x.svg?raw";
import CHEVRON_DOWN_SVG from "../../assets/svg/chevron-down.svg?raw";
import STAR_SVG from "../../assets/svg/star.svg?raw";
import RETRY_SVG from "../../assets/svg/retry.svg?raw";
import { createSkeleton } from "../../utils/skeleton.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";
import { isBetaV2Active } from "../beta/features.ts";


const OUTSTANDING_CACHE_TTL_MS = 60 * 1000;

const DATE_COLUMN_WIDTH = "150px";
const SCORE_COLUMN_WIDTH = "24px";

interface MarkedProject {
  projects_user_id: number;
  project_name: string;
  project_slug: string;
  final_mark: number;
  last_event_date: string;
  is_validated: boolean;
  occurrence: number;
  is_outstanding?: number;
  teams: {
    last_event_date: string;
    final_mark: number;
    is_validated: boolean;
    occurrence: number;
  }[];
}

const INJECTED_ID = "ft-marks-injected";
const SKELETON_ID = "ft-marks-skeleton";

const dateObservers = new WeakMap<HTMLElement, MutationObserver>();
const sidebarObservers: MutationObserver[] = [];

let marksCache: Record<string, MarkedProject[]> = {};
let marksInitialized = false;
let betaV2Active = false;
let ownProfileLoading = false;
let otherProfileRunning = false;
let cachedToken: string | null = null;
let cachedLogin: string | null = null;

let activeOwnCursusId: string | null = null;
let pendingOwnCursusId: string | null = null;
let ownSwitchSeq = 0;
let ownMarksLoading: string | null = null;
let ownInjecting = false;
let ownCardObserver: MutationObserver | null = null;
let ownObserverFrame = 0;

let otherProjectsLogin: string | null = null;
let activeOtherCursusId: string | null = null;
let otherProjectsInjecting = false;
let otherProjectsObserver: MutationObserver | null = null;
let otherProjectsFrame = 0;

function formatDate(dateStr: string): string {
  const d = parseIntraDate(dateStr);
  const now = new Date();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const eventMidnight = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
  ).getTime();
  const days = Math.floor((todayMidnight - eventMidnight) / 86400000);
  const relative =
    days < 1 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`;
  const real = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${relative} (${real})`;
}

function formatTooltipDate(dateStr: string): string {
  const d = parseIntraDate(dateStr);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear() % 100).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yy} ${hh}:${min}`;
}

export function waitForCursusId(_timeout = 10000): Promise<string> {
  const stored = sessionStorage.getItem("ft_active_cursus_id");
  // The hook clears this on page load, so a value here comes from a native
  // request made during this page load. Otherwise render the default 42
  // cursus immediately and let a later 42_CURSUS_ID event switch if needed.
  return Promise.resolve(stored || "21");
}

let cursusDomObserver: MutationObserver | null = null;
let cursusDomFrame = 0;
let lastDomCursusId: string | null = null;

function currentCursusIdFromDom(): string | null {
  const links = document.querySelectorAll<HTMLAnchorElement>(
    'a[href*="/experiences/cursus_id/"]',
  );
  for (const link of Array.from(links)) {
    const match = (link.getAttribute("href") ?? "").match(
      /\/experiences\/cursus_id\/(\d+)/,
    );
    if (match) return match[1];
  }
  return null;
}

function checkCursusDom(): void {
  const id = currentCursusIdFromDom();
  if (!id || id === lastDomCursusId) return;
  lastDomCursusId = id;
  const active = activeOwnCursusId ?? activeOtherCursusId;
  if (id === active) return;
  try {
    sessionStorage.setItem("ft_active_cursus_id", id);
  } catch {
    /* sessionStorage unavailable */
  }
  document.dispatchEvent(
    new CustomEvent("42_CURSUS_ID", { detail: id }),
  );
}

/** Watches the profile cursus combobox (Radix) for selection changes. */
function observeCursusSelection(): void {
  if (cursusDomObserver) return;
  const schedule = () => {
    if (cursusDomFrame) return;
    cursusDomFrame = requestAnimationFrame(() => {
      cursusDomFrame = 0;
      checkCursusDom();
    });
  };
  cursusDomObserver = new MutationObserver(schedule);
  cursusDomObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href"],
  });
  document.addEventListener("click", schedule, true);
  schedule();
}

let outstandingCache: Record<number, number> | null = null;

interface OutstandingCacheEntry {
  ids: Record<number, number>;
  count?: number;
  fetchedAt: number;
}

/**
 * Read a cached outstanding-projects entry. Storage may hold a value written
 * by an older version (or a corrupt one); parsing must never break the marks.
 */
function readOutstandingCache(raw: string): OutstandingCacheEntry | null {
  try {
    const parsed = JSON.parse(raw) as Partial<OutstandingCacheEntry> | null;
    if (!parsed || typeof parsed !== "object") return null;
    const { ids, count, fetchedAt } = parsed;
    if (typeof fetchedAt !== "number") return null;
    if (!ids || typeof ids !== "object" || Array.isArray(ids)) return null;
    return { ids, count, fetchedAt };
  } catch {
    return null;
  }
}

const OUTSTANDING_CACHE_PREFIX = "OUTSTANDING_CACHE_";
const OUTSTANDING_CACHE_MAX_LOGINS = 50;
let outstandingCachePrunedAt = 0;

/** Drop the least recently written per-login caches; refilling one is cheap. */
async function pruneOutstandingCache(): Promise<void> {
  const now = Date.now();
  if (now - outstandingCachePrunedAt < 24 * 60 * 60 * 1000) return;
  outstandingCachePrunedAt = now;
  try {
    const all = await chrome.storage.local.get(null);
    const entries: { key: string; fetchedAt: number }[] = [];
    for (const [key, value] of Object.entries(all)) {
      if (!key.startsWith(OUTSTANDING_CACHE_PREFIX)) continue;
      const entry =
        typeof value === "string" ? readOutstandingCache(value) : null;
      entries.push({ key, fetchedAt: entry?.fetchedAt ?? 0 });
    }
    if (entries.length <= OUTSTANDING_CACHE_MAX_LOGINS) return;
    entries.sort((a, b) => b.fetchedAt - a.fetchedAt);
    await chrome.storage.local.remove(
      entries.slice(OUTSTANDING_CACHE_MAX_LOGINS).map((entry) => entry.key),
    );
  } catch {
    // a cache that cannot be pruned must not break the marks
  }
}

async function fetchOutstandingProjects(
  targetLogin?: string,
  count?: number,
): Promise<Record<number, number>> {
  const cacheKey = targetLogin
    ? `OUTSTANDING_CACHE_${targetLogin}`
    : "OUTSTANDING_CACHE";
  const stored = await chrome.storage.local.get([
    cacheKey,
    "CLOUD_LOGIN",
    "CLOUD_TOKEN",
  ]);
  const raw = stored[cacheKey];
  if (raw && typeof raw === "string") {
    const cached = readOutstandingCache(raw);
    if (cached) {
      const age = Date.now() - cached.fetchedAt;
      if (age < OUTSTANDING_CACHE_TTL_MS && count === cached.count) {
        if (!targetLogin) outstandingCache = cached.ids;
        return cached.ids;
      }
    }
  }

  const cloudLogin: string | null = (stored["CLOUD_LOGIN"] as string) || null;
  const sessionToken: string = (stored["CLOUD_TOKEN"] as string) || "";
  if (!cloudLogin || !sessionToken) {
    return targetLogin ? {} : outstandingCache || {};
  }

  const hashedLogin = await hashLogin(cloudLogin);
  try {
    let path = `/api/v1/private/outstanding?login=${encodeURIComponent(hashedLogin)}`;
    if (targetLogin) {
      path += `&target=${encodeURIComponent(targetLogin)}`;
      if (count !== undefined) path += `&count=${count}`;
    }
    const res = await workerFetch(path, { token: sessionToken });
    if (!res.ok) {
      return targetLogin ? {} : outstandingCache || {};
    }

    const data = (await res.json()) as { ids: Record<number, number> };
    const ids: Record<number, number> = {};
    for (const [key, c] of Object.entries(data.ids || {})) {
      ids[Number(key)] = c;
    }
    await chrome.storage.local.set({
      [cacheKey]: JSON.stringify({
        ids,
        count,
        fetchedAt: Date.now(),
      }),
    });
    if (!targetLogin) outstandingCache = ids;
    else void pruneOutstandingCache();
    return ids;
  } catch (err) {
    return targetLogin ? {} : outstandingCache || {};
  }
}

async function fetchMarks(
  login: string,
  token: string,
  cursusId: string,
  targetLogin?: string,
): Promise<MarkedProject[]> {
  const data = await intrapyFetch<MarkedProject[]>(
    `/api/v1/users/${login}/projects/marked?cursus_id=${cursusId}`,
    token,
  );
  if (!Array.isArray(data)) return [];
  try {
    const filtered = data.filter((p) => p.final_mark !== null);

    const outstanding = await fetchOutstandingProjects(
      targetLogin,
      filtered.length,
    );

    const outstandingCount = Object.keys(outstanding).length;
    let starredCount = 0;
    for (const p of filtered) {
      const oc = outstanding[p.projects_user_id];
      if (oc) {
        p.is_outstanding = oc;
        starredCount++;
      }
    }
    return filtered;
  } catch (err) {
    return [];
  }
}

function findCard(title: "PROJECTS" | "MARKS"): HTMLElement | null {
  const cards = document.querySelectorAll<HTMLElement>(".bg-white.md\\:h-96");
  for (const card of cards) {
    const titleEl = card.querySelector("[class*='uppercase']");
    const text = titleEl?.textContent?.trim();
    if (text?.toUpperCase().startsWith(title)) {
      return card;
    }
  }
  return null;
}

export function renderStatusIcon(
  container: HTMLElement,
  isValidated: boolean,
): void {
  container.className = isValidated ? "text-green-500" : "text-red-500";
  container.classList.toggle("ft-proj-status", betaV2Active);
  render(
    html`<span class="size-6 flex items-center justify-center"
      >${unsafeHTML(isValidated ? CHECK_SVG : X_SVG)}</span
    >`,
    container,
  );
  const svg = container.querySelector("svg");
  if (svg) {
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.style.display = "block";
    svg.style.fill = isValidated ? "#22c55e" : "#ef4444";
  }
}

function createStars(count: number): HTMLElement {
  const wrap = document.createElement("span");
  wrap.className = "ft-proj-stars";
  wrap.dataset.starCount = String(count);
  if (!betaV2Active) {
    wrap.textContent = "⭐".repeat(count);
    return wrap;
  }
  render(
    html`${Array.from(
      { length: count },
      () => html`<span class="ft-proj-star">${unsafeHTML(STAR_SVG)}</span>`,
    )}`,
    wrap,
  );
  return wrap;
}

export function createChevronElement(): SVGElement {
  const span = document.createElement("span");
  render(unsafeHTML(CHEVRON_DOWN_SVG), span);
  const chevron = span.querySelector("svg")! as SVGElement;
  chevron.setAttribute("width", "18");
  chevron.setAttribute("height", "18");
  chevron.classList.add("lucide", "lucide-chevron-down");
  chevron.style.transition = "transform 0.2s";
  return chevron;
}

export function createProjectLink(project: MarkedProject): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = `https://projects.intra.42.fr/projects/${project.project_slug}/projects_users/${project.projects_user_id}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.className = "text-legacy-main hover:underline text-xs";
  link.textContent =
    !betaV2Active && project.teams.length > 1
      ? `${project.project_name} #${project.occurrence}`
      : project.project_name;
  return link;
}

function createRetryBadge(occurrence: number): HTMLElement {
  const badge = document.createElement("span");
  badge.className = "ft-proj-retry";
  badge.dataset.tip = `${occurrence} ${occurrence === 1 ? "retry" : "retries"}`;
  badge.dataset.tipSize = "12px";
  render(
    html`${occurrence}<span class="ft-proj-retry-icon">${unsafeHTML(
      RETRY_SVG.replace("<svg", '<svg width="11" height="11" aria-hidden="true"'),
    )}</span>`,
    badge,
  );
  return badge;
}


function createGradeBadge(mark: number, validated: boolean): HTMLElement {
  const badge = document.createElement("span");
  badge.className = `ft-proj-grade ${validated ? "is-validated" : "is-failed"}`;
  badge.textContent = String(mark);
  return badge;
}

function createOutstandingBadge(count: number): HTMLElement {
  const badge = document.createElement("span");
  badge.className = "ft-proj-outstanding";
  badge.dataset.tip = `${count} outstanding`;
  badge.dataset.tipSize = "12px";
  badge.dataset.count = String(count);
  render(
    html`${Array.from(
      { length: count },
      () =>
        html`<span class="ft-proj-outstanding-star">${unsafeHTML(
          STAR_SVG.replace(
            "<svg",
            '<svg width="12" height="12" style="width:12px;height:12px;display:block"',
          ),
        )}</span>`,
    )}`,
    badge,
  );
  return badge;
}

export function createTeamRow(
  project: MarkedProject,
  team: MarkedProject["teams"][0],
): HTMLElement {
  const row = document.createElement("div");
  row.className =
    "ft-proj-row ft-proj-team-row flex flex-row justify-between text-gray-400 hover:text-black hover:bg-gray-300 py-1 px-2";

  const left = document.createElement("div");
  left.className =
    "ft-proj-left flex flex-row gap-1 items-center flex-1";
  const top = document.createElement("div");
  top.className = "flex flex-row gap-1 items-center";
  const label = document.createElement("span");
  label.className = "text-xs";
  label.textContent = betaV2Active
    ? project.project_name
    : `${project.project_name} #${team.occurrence}`;
  top.appendChild(label);
  if (betaV2Active && team.occurrence > 0) {
    top.appendChild(createRetryBadge(team.occurrence));
  }
  left.appendChild(top);
  const date = document.createElement("span");
  date.className = "ft-proj-date ft-proj-team-date text-xs opacity-60";
  date.style.cssText = betaV2Active
    ? ""
    : "margin-left: auto; min-width: 170px; text-align: right; flex-shrink: 0; margin-right: 12px;";
  date.textContent = formatDate(team.last_event_date);
  if (!betaV2Active) left.appendChild(date);
  row.appendChild(left);

  const right = document.createElement("p");
  right.className =
    "ft-proj-right text-xs flex flex-row items-center gap-1" +
    (betaV2Active ? " ft-proj-right-grid" : "");
  right.style.minWidth = "52px";
  if (betaV2Active) {
    right.appendChild(date);
    right.appendChild(createGradeBadge(team.final_mark, team.is_validated));
  } else {
    const icon = document.createElement("div");
    renderStatusIcon(icon, team.is_validated);
    right.appendChild(icon);
    const teamScore = document.createElement("span");
    teamScore.className = "ft-proj-score";
    teamScore.style.display = "inline-block";
    teamScore.style.minWidth = SCORE_COLUMN_WIDTH;
    teamScore.style.textAlign = "right";
    teamScore.style.fontFamily = "var(--font-sans)";
    teamScore.textContent = String(team.final_mark);
    right.appendChild(teamScore);
  }
  row.appendChild(right);

  return row;
}

async function waitForCard(
  title: "PROJECTS" | "MARKS",
): Promise<HTMLElement | null> {
  for (let i = 0; i < 100; i++) {
    const card = findCard(title);
    if (card) {
      if (i >= 30) return card;
      const ul = card.querySelector(".h-full ul");
      const lis = ul?.querySelectorAll("li");
      if (lis && lis.length > 0) return card;
    }
    await new Promise((r) => requestAnimationFrame(r));
  }
  return null;
}

function removeMarksSkeleton() {
  document.getElementById(SKELETON_ID)?.remove();
}

function injectProjectsCardStyles() {
  const CSS_TEXT = `
    /* Mirrors the beta projects-page redesign: 10px corners, currentColor
       tinted surfaces and compact chip action buttons. */
    .ft-proj-outer {
      overflow: hidden !important;
    }

    .ft-proj-card {
      gap: 8px;
      height: 100%;
      min-height: 0;
      padding: 0;
      border: 0;
      background: transparent;
      overflow: hidden;
    }

    /* The native badges slot used to stretch to the full card height; let it
       hug its content so the project list owns the scrollable remainder. */
    .ft-proj-card > .h-full {
      height: auto !important;
      flex: 0 0 auto;
    }

    .ft-other-profile-card .ft-proj-card:has(> #ft-marks-injected) > .h-full {
      display: none !important;
    }

    .ft-proj-card > .ft-proj-marks-scroll {
      height: auto !important;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 10px;
      scrollbar-gutter: stable;
      scrollbar-width: thin;
    }

    .ft-proj-marks-scroll > .ft-proj-list {
      flex: 0 0 auto;
      min-height: 0;
      overflow: visible;
      padding: 8px 0 0 !important;
    }


    .ft-proj-header {
      margin-bottom: 0 !important;
      gap: 10px !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }

    .ft-proj-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 2.25rem;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid hsl(var(--primary, 199 89% 48%));
      background-color: color-mix(
        in oklab,
        hsl(var(--primary, 199 89% 48%)) 8%,
        transparent
      );
      color: inherit !important;
      font-size: 0.8125rem !important;
      font-weight: 700 !important;
      letter-spacing: 0.04em;
      opacity: 1;
    }

    .ft-proj-actions {
      gap: 6px !important;
      flex-wrap: wrap;
      justify-content: flex-end;
      margin-left: auto !important;
    }

    .ft-proj-actions > a,
    .ft-proj-actions > button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2.25rem;
      padding: 0 12px !important;
      border-radius: 10px !important;
      border: 1px solid
        color-mix(in srgb, currentColor 16%, transparent) !important;
      background-color: color-mix(
        in srgb,
        currentColor 5%,
        transparent
      ) !important;
      color: inherit !important;
      font-size: 0.8125rem !important;
      font-weight: 600 !important;
      line-height: 1.2 !important;
      letter-spacing: 0;
      text-transform: none !important;
      transition: background-color 120ms ease;
    }

    .ft-proj-actions > a:hover,
    .ft-proj-actions > button:hover {
      background-color: color-mix(
        in srgb,
        currentColor 12%,
        transparent
      ) !important;
      opacity: 1 !important;
    }

    .ft-proj-list {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 8px 10px 0 0 !important;
      margin-top: 4px;
      scrollbar-gutter: stable;
      scrollbar-width: thin;
      font-family: var(--font-sans) !important;
    }

    .ft-proj-list > .flex.flex-col {
      gap: 6px;
    }

    .ft-proj-row {
      padding: 8px 10px !important;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
      background-color: color-mix(in srgb, currentColor 2%, transparent);
      transition: background-color 120ms ease;
    }

    .ft-proj-row:hover {
      background-color: color-mix(
        in srgb,
        currentColor 7%,
        transparent
      ) !important;
      color: inherit !important;
    }

    .ft-proj-btn {
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .ft-proj-left {
      min-width: 0;
      gap: 8px !important;
      align-items: center;
    }

    .ft-proj-left.flex-col {
      align-items: flex-start !important;
      gap: 2px !important;
    }

    .ft-proj-left a {
      font-size: 0.82rem !important;
      font-weight: 600;
      text-decoration: none;
    }

    .ft-proj-left a:hover {
      text-decoration: underline;
    }

    .ft-proj-left .lucide-chevron-down {
      width: 14px !important;
      height: 14px !important;
      opacity: 0.55;
    }

    .ft-proj-right {
      gap: 8px !important;
      min-width: 0 !important;
    }

    .ft-proj-date {
      min-width: 9.5rem !important;
      font-size: 0.7rem !important;
      opacity: 0.55;
      white-space: nowrap;
    }

    .ft-proj-team-date {
      min-width: 10.5rem !important;
      margin-right: 8px !important;
    }

    .ft-proj-score {
      min-width: 1.5rem !important;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .ft-proj-status {
      width: 1.25rem;
      height: 1.25rem;
    }

    .ft-proj-status svg {
      width: 16px !important;
      height: 16px !important;
    }

    .ft-proj-teams {
      padding-left: 12px !important;
      border-top: 1px solid
        color-mix(in srgb, currentColor 10%, transparent) !important;
      border-left: 2px solid
        color-mix(in srgb, currentColor 14%, transparent) !important;
      margin: 0 4px 4px;
      gap: 4px;
    }

    .ft-proj-teams .ft-proj-row {
      border-color: transparent;
      background: transparent;
      padding: 6px 8px !important;
    }

    .ft-proj-teams .ft-proj-row:hover {
      background-color: color-mix(
        in srgb,
        currentColor 6%,
        transparent
      ) !important;
    }

    .ft-proj-team-row {
      color: inherit !important;
      opacity: 0.7;
    }




    .ft-proj-right.ft-proj-right-grid {
      display: grid !important;
      grid-template-columns: 8.5rem 3.5rem;
      align-items: center;
      justify-items: end;
      gap: 12px !important;
      min-width: 0 !important;
    }

    .ft-proj-right-grid .ft-proj-date {
      grid-column: 1;
      min-width: 0 !important;
      text-align: right !important;
      margin-right: 0 !important;
    }

    .ft-proj-right-grid .ft-proj-grade {
      grid-column: 2;
      justify-self: end;
      width: 3.5rem;
      height: 1.75rem;
      padding: 0 6px;
    }

    .ft-proj-outstanding {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: 1.5rem;
      padding: 0 8px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, #f59e0b 55%, transparent);
      background-color: color-mix(in srgb, #f59e0b 14%, transparent);
      color: #f59e0b;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      flex-shrink: 0;
    }

    .ft-proj-list .ft-proj-outstanding,
    .ft-proj-list .ft-proj-outstanding span {
      color: #f59e0b !important;
    }

    .ft-proj-outstanding-star {
      display: inline-flex;
      width: 12px;
      height: 12px;
    }

    .ft-proj-outstanding svg,
    .ft-proj-outstanding svg path {
      width: 100%;
      height: 100%;
      display: block;
      fill: #fbbf24 !important;
      stroke: #fbbf24 !important;
    }

    .ft-proj-date-under {
      min-width: 0 !important;
      text-align: left !important;
      margin-right: 0 !important;
      font-size: 0.6875rem !important;
    }

    .ft-proj-grade {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 2rem;
      height: 1.5rem;
      padding: 0 8px;
      border-radius: 10px;
      color: #fff;
      font-family: var(--font-sans);
      font-size: 0.875rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      flex-shrink: 0;
    }

    .ft-proj-grade.is-validated {
      background-color: #22c55e;
    }

    .ft-proj-grade.is-failed {
      background-color: #ef4444;
    }

    .ft-proj-list .ft-proj-stars,
    .ft-proj-stars {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      color: #fbbf24 !important;
      flex-shrink: 0;
    }

    .ft-proj-list .ft-proj-star,
    .ft-proj-star {
      display: inline-flex;
      width: 15px;
      height: 15px;
      color: #fbbf24 !important;
    }

    .ft-proj-stars svg,
    .ft-proj-stars svg path {
      width: 100%;
      height: 100%;
      display: block;
      fill: #fbbf24 !important;
      stroke: #fbbf24 !important;
    }

    .ft-proj-retry {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 1px 6px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
      background-color: color-mix(in srgb, currentColor 6%, transparent);
      font-size: 0.6875rem;
      font-weight: 600;
      line-height: 1.4;
      font-variant-numeric: tabular-nums;
      opacity: 0.75;
      flex-shrink: 0;
    }


    .ft-proj-retry-icon {
      display: inline-flex;
      width: 11px;
      height: 11px;
    }

    .ft-proj-retry-icon svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;
  const existing = document.getElementById("ft-proj-card-style");
  if (existing) existing.textContent = CSS_TEXT;
  else ensureDocumentStyle("ft-proj-card-style", CSS_TEXT);
}


function styleBetaMarksRows(card: HTMLElement): void {
  if (!betaV2Active) return;
  const container = card.querySelector<HTMLElement>(".flex.flex-col.gap-2");
  if (!container) return;
  container.classList.add("ft-proj-list");
  container.parentElement?.classList.add("ft-proj-marks-scroll");
  container
    .querySelectorAll<HTMLElement>(":scope > div")
    .forEach((entry) => {
      const row = entry.querySelector<HTMLElement>(
        ".flex.flex-row.justify-between",
      );
      if (!row) return;
      row.classList.add("ft-proj-row");
      const left = row.querySelector<HTMLElement>(":scope > div:first-child");
      const right = row.querySelector<HTMLElement>(":scope > div:last-child");
      if (!left || !right) return;
      left.classList.add("ft-proj-left");
      right.classList.add("ft-proj-right", "ft-proj-right-grid");

      if (!left.querySelector(".ft-proj-retry")) {
        const teamDates = entry.getAttribute("data-team-dates");
        if (teamDates) {
          try {
            const keys = Object.keys(JSON.parse(teamDates) as object)
              .map(Number)
              .filter((n) => Number.isFinite(n));
            const maxOcc = keys.length ? Math.max(...keys) : 0;
            if (maxOcc > 0) {
              const retry = createRetryBadge(maxOcc);
              const chevron = left.querySelector(":scope > svg");
              if (chevron) left.insertBefore(retry, chevron);
              else left.appendChild(retry);
            }
          } catch {
            /* ignore malformed team dates */
          }
        }
      }

      let date = right.querySelector<HTMLElement>(".ft-proj-date");
      if (!date) {
        let dateText = "";
        const dateWalker = document.createTreeWalker(
          left,
          NodeFilter.SHOW_TEXT,
        );
        let dateNode: Text | null;
        while ((dateNode = dateWalker.nextNode() as Text | null)) {
          const parent = dateNode.parentElement;
          if (!parent) continue;
          if (
            parent.closest(
              "a, button, svg, .ft-proj-retry, .ft-proj-outstanding",
            )
          )
            continue;
          const text = dateNode.textContent?.trim() ?? "";
          if (!text) continue;
          dateText = dateText ? `${dateText} ${text}` : text;
          dateNode.textContent = "";
        }
        const ts = entry.getAttribute("data-last-event-date");
        if (ts) {
          const parsed = parseIntraDate(ts);
          if (!Number.isNaN(parsed.getTime())) dateText = formatDate(ts);
        }
        if (dateText) {
          date = document.createElement("span");
          date.className = "ft-proj-date";
          date.textContent = dateText;
          right.appendChild(date);
        }
      }
      date?.classList.remove("opacity-50", "text-sm");

      let count = 0;
      const leftStars = left.querySelector<HTMLElement>(".ft-proj-stars");
      if (leftStars) {
        count = Number(leftStars.dataset.starCount ?? 0);
        leftStars.remove();
      }

      const existingOutstanding = right.querySelector<HTMLElement>(
        ".ft-proj-outstanding",
      );
      const status = right.querySelector<HTMLElement>(
        ".text-green-500, .text-red-500",
      );
      const score = right.querySelector<HTMLElement>(".ft-proj-score");
      let scoreValue = score
        ? Number((score.textContent ?? "").trim())
        : NaN;
      let scoreNode: Text | null = null;
      if (!Number.isFinite(scoreValue)) {
        const scoreWalker = document.createTreeWalker(
          right,
          NodeFilter.SHOW_TEXT,
        );
        let node: Text | null;
        while ((node = scoreWalker.nextNode() as Text | null)) {
          const parent = node.parentElement;
          if (!parent) continue;
          if (
            parent.closest(
              "svg, .ft-proj-date, .ft-proj-grade, .ft-proj-outstanding, .text-green-500, .text-red-500",
            )
          )
            continue;
          const text = node.textContent?.trim() ?? "";
          if (/^\d+(?:\.\d+)?$/.test(text)) {
            scoreNode = node;
            scoreValue = Number(text);
            break;
          }
        }
      }
      if (status) {
        const validated = status.classList.contains("text-green-500");
        const existingGrade = right.querySelector<HTMLElement>(
          ".ft-proj-grade",
        );
        let mark = scoreValue;
        if (!Number.isFinite(mark)) {
          mark = Number((existingGrade?.textContent ?? "").trim());
        }
        if (!Number.isFinite(mark)) mark = 0;
        status.remove();
        score?.remove();
        if (scoreNode?.parentNode) scoreNode.parentNode.removeChild(scoreNode);
        existingOutstanding?.remove();
        right
          .querySelectorAll(".ft-proj-grade")
          .forEach((el) => el.remove());
        right.appendChild(createGradeBadge(mark, validated));
      } else {
        const existingGrade = right.querySelector<HTMLElement>(
          ".ft-proj-grade",
        );
        if (existingGrade?.classList.contains("has-outstanding")) {
          const mark = Number((existingGrade.textContent ?? "").trim());
          const validated =
            existingGrade.classList.contains("is-validated");
          existingGrade.replaceWith(createGradeBadge(mark, validated));
        }
      }
      const leftOutstanding = left.querySelector<HTMLElement>(
        ".ft-proj-outstanding",
      );
      const outstandingCount = Math.max(
        count,
        Number(leftOutstanding?.dataset.count ?? 0),
      );
      if (outstandingCount > 0) {
        const badge = createOutstandingBadge(outstandingCount);
        badge.dataset.count = String(outstandingCount);
        if (!leftOutstanding) {
          const chevron = left.querySelector(":scope > svg");
          if (chevron) chevron.insertAdjacentElement("afterend", badge);
          else left.appendChild(badge);
        }
      }

      // Keep column order: date, grade.
      const nodes = [
        right.querySelector<HTMLElement>(".ft-proj-date"),
        right.querySelector<HTMLElement>(".ft-proj-grade"),
      ].filter((el): el is HTMLElement => !!el);
      const currentOrder = Array.from(right.children).filter((el) =>
        nodes.includes(el as HTMLElement),
      );
      if (
        currentOrder.length !== nodes.length ||
        currentOrder.some((el, i) => el !== nodes[i])
      ) {
        nodes.forEach((el) => right.appendChild(el));
      }

      entry
        .querySelectorAll<HTMLElement>(".flex.flex-col.border-l-2")
        .forEach((panel) => {
          panel.classList.add("ft-proj-teams");
          panel
            .querySelectorAll<HTMLElement>(
              ":scope > .flex.flex-row.justify-between",
            )
            .forEach((teamRow) => {
              if (teamRow.querySelector(".ft-proj-grade")) return;
              teamRow.classList.add("ft-proj-row", "ft-proj-team-row");
              const leftP = teamRow.querySelector<HTMLElement>(
                ":scope > p:first-child",
              );
              const rightP = teamRow.querySelector<HTMLElement>(
                ":scope > p:last-child",
              );
              if (!leftP || !rightP) return;
              leftP.classList.add("ft-proj-left");
              rightP.classList.add("ft-proj-right", "ft-proj-right-grid");

              const link = leftP.querySelector<HTMLAnchorElement>("a");
              let occurrence = 0;
              if (link) {
                const match = (link.textContent ?? "").match(
                  /^(.*?)\s*#(\d+)\s*$/,
                );
                if (match) {
                  link.textContent = match[1].trim();
                  occurrence = Number(match[2]);
                }
              }
              if (occurrence > 0 && !leftP.querySelector(".ft-proj-retry")) {
                leftP.appendChild(createRetryBadge(occurrence));
              }

              let dateText = "";
              Array.from(leftP.childNodes).forEach((node) => {
                if (node === link) return;
                if (node.nodeType === Node.TEXT_NODE) {
                  const text = node.textContent?.trim() ?? "";
                  if (text) {
                    dateText = text;
                    node.textContent = "";
                  }
                }
              });

              let mark = 0;
              let validated = true;
              const status = rightP.querySelector<HTMLElement>(
                ".text-green-500, .text-red-500",
              );
              if (status) {
                validated = status.classList.contains("text-green-500");
                for (const node of Array.from(rightP.childNodes)) {
                  if (node === status) continue;
                  if (
                    node.nodeType === Node.TEXT_NODE &&
                    node.textContent?.trim()
                  ) {
                    mark = Number(node.textContent.trim());
                    node.textContent = "";
                    break;
                  }
                }
                status.remove();
              }
              const oldScore =
                rightP.querySelector<HTMLElement>(".ft-proj-score");
              if (oldScore) {
                if (!Number.isFinite(mark) || mark === 0) {
                  mark = Number((oldScore.textContent ?? "").trim());
                }
                oldScore.remove();
              }
              if (!Number.isFinite(mark)) mark = 0;

              rightP
                .querySelectorAll<HTMLElement>(
                  ".ft-proj-date, .ft-proj-grade, .ft-proj-outstanding",
                )
                .forEach((el) => el.remove());
              const dateSpan = document.createElement("span");
              dateSpan.className = "ft-proj-date opacity-50";
              dateSpan.textContent = dateText;
              rightP.appendChild(dateSpan);
              rightP.appendChild(createGradeBadge(mark, validated));
            });
        });
    });
}

function tagProjectsCard(card: HTMLElement) {
  const inner = card.querySelector<HTMLElement>(
    ".flex.flex-col.w-full.h-full",
  );
  if (!inner) return;
  card.classList.add("ft-proj-outer");
  if (location.pathname.startsWith("/users/")) {
    card.classList.add("ft-other-profile-card");
  }
  inner.classList.add("ft-proj-card");

  const header = inner.firstElementChild;
  if (header instanceof HTMLElement) {
    header.classList.add("ft-proj-header");
    const title = header.firstElementChild;
    if (title instanceof HTMLElement) title.classList.add("ft-proj-title");
    const actions = header.children[1];
    if (actions instanceof HTMLElement) actions.classList.add("ft-proj-actions");
  }

  card
    .querySelector<HTMLElement>("#ft-marks-injected")
    ?.classList.add("ft-proj-list");
  card
    .querySelectorAll<HTMLElement>(".ft-proj-list .flex.flex-row.justify-between")
    .forEach((row) => row.classList.add("ft-proj-row"));
}

/**
 * Holds the space of the finished-projects list inside the PROJECTS card while
 * the intra API request is in flight, so the rows do not pop in afterwards.
 */
function showMarksSkeleton(card: HTMLElement) {
  if (document.getElementById(SKELETON_ID)) return;
  if (document.getElementById(INJECTED_ID)) return;

  const inner = card.querySelector<HTMLElement>(".flex.flex-col.w-full.h-full");
  if (!inner) return;
  // Tag before inserting so the card's beta restyle collapses the native
  // h-full slot and keeps the skeleton where the project list will appear.
  if (betaV2Active) tagProjectsCard(card);

  const hFull = inner.querySelector<HTMLElement>(".h-full");
  const hasBadges = hFull?.querySelector("ul")?.style.display === "none";

  const container = document.createElement("div");
  container.id = SKELETON_ID;
  container.className = "ft-proj-list";
  container.style.cssText = `padding: 0.5rem 8px 0.5rem 0; font-family: ${INTRA_FONT};`;

  const widths = ["58%", "44%", "66%", "38%", "52%", "48%"];
  for (const width of widths) {
    const row = document.createElement("div");
    row.className = "ft-proj-row flex flex-row justify-between items-center py-1 px-2";
    row.appendChild(createSkeleton({ width, height: "12px" }));

    const right = document.createElement("div");
    right.className = "flex flex-row items-center gap-2";
    right.appendChild(
      createSkeleton({ width: DATE_COLUMN_WIDTH, height: "12px" }),
    );
    right.appendChild(
      createSkeleton({ width: SCORE_COLUMN_WIDTH, height: "12px" }),
    );
    row.appendChild(right);

    container.appendChild(row);
  }

  if (hFull) {
    inner.insertBefore(container, hFull.nextSibling);
  } else {
    inner.appendChild(container);
  }
}

function injectFinishedProjects(card: HTMLElement, marks: MarkedProject[]) {
  removeMarksSkeleton();
  document.getElementById(INJECTED_ID)?.remove();

  if (marks.length === 0) return;

  const inner = card.querySelector<HTMLElement>(".flex.flex-col.w-full.h-full");
  if (!inner) return;

  const hFull = inner.querySelector<HTMLElement>(".h-full");
  const hasBadges = hFull?.querySelector("ul")?.style.display === "none";

  const sorted = [...marks].sort(
    (a, b) =>
      new Date(b.last_event_date).getTime() -
      new Date(a.last_event_date).getTime(),
  );

  const container = document.createElement("div");
  container.id = INJECTED_ID;
  container.className = "ft-proj-list";
  container.style.cssText = `padding: 0.5rem 8px 0.5rem 0; font-family: ${INTRA_FONT};`;

  const list = document.createElement("div");
  list.className = "flex flex-col";

  for (const project of sorted) {
    if (project.teams && project.teams.length > 1) {
      const wrapper = document.createElement("div");
      wrapper.className = "w-full";

      const uid = `ft-teams-${project.projects_user_id}`;
      let expanded = false;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ft-proj-btn w-full text-xs";
      btn.style.fontWeight = "400";

      const row = document.createElement("div");
      row.className =
        "ft-proj-row flex flex-row justify-between hover:bg-gray-300 py-1 px-2";

      const left = document.createElement("div");
      left.className =
        "ft-proj-left flex flex-row gap-1 items-center flex-1";
      const leftTop = document.createElement("div");
      leftTop.className = "flex flex-row gap-1 items-center";
      leftTop.appendChild(createProjectLink(project));
      if (!betaV2Active && project.is_outstanding) {
        leftTop.appendChild(createStars(project.is_outstanding));
      }
      if (betaV2Active && project.occurrence > 0) {
        leftTop.appendChild(createRetryBadge(project.occurrence));
      }
      leftTop.appendChild(createChevronElement());
      if (betaV2Active && project.is_outstanding) {
        leftTop.appendChild(createOutstandingBadge(project.is_outstanding));
      }
      left.appendChild(leftTop);
      row.appendChild(left);

      const right = document.createElement("div");
      right.className =
        "ft-proj-right text-xs flex flex-row items-center gap-2" +
        (betaV2Active ? " ft-proj-right-grid" : "");
      right.style.minWidth = "52px";
      const time = document.createElement("span");
      time.className = "ft-proj-date opacity-50";
      time.style.fontFamily = "var(--font-sans)";
      time.textContent = formatDate(project.last_event_date);
      if (betaV2Active) {
        right.appendChild(time);
      } else {
        time.style.display = "inline-block";
        time.style.minWidth = DATE_COLUMN_WIDTH;
        time.style.textAlign = "right";
        right.appendChild(time);
      }
      if (betaV2Active) {
        right.appendChild(
          createGradeBadge(project.final_mark, project.is_validated),
        );
      } else {
        const iconWrap = document.createElement("div");
        renderStatusIcon(iconWrap, project.is_validated);
        right.appendChild(iconWrap);
        const score = document.createElement("span");
        score.className = "ft-proj-score";
        score.style.display = "inline-block";
        score.style.minWidth = SCORE_COLUMN_WIDTH;
        score.style.textAlign = "right";
        score.style.fontFamily = "var(--font-sans)";
        score.textContent = String(project.final_mark);
        right.appendChild(score);
      }
      row.appendChild(right);
      btn.appendChild(row);
      wrapper.appendChild(btn);

      const panel = document.createElement("div");
      panel.id = uid;
      panel.className = "ft-proj-teams";
      panel.style.display = "none";
      panel.style.padding = "0 0 0 12px";
      panel.style.borderTop = "1px solid hsl(var(--primary) / 0.2)";

      const sortedTeams = [...project.teams].sort(
        (a, b) => b.occurrence - a.occurrence,
      );
      for (const team of sortedTeams) {
        panel.appendChild(createTeamRow(project, team));
      }

      wrapper.appendChild(panel);

      const chevron = left.querySelector(".lucide-chevron-down") as HTMLElement;
      btn.onclick = (e) => {
        if (
          e.target instanceof HTMLAnchorElement ||
          (e.target as HTMLElement).closest("a")
        )
          return;
        e.preventDefault();
        expanded = !expanded;
        panel.style.display = expanded ? "block" : "none";
        if (chevron) chevron.style.transform = expanded ? "rotate(180deg)" : "";
      };

      list.appendChild(wrapper);
    } else {
      const item = document.createElement("div");
      item.className =
        "ft-proj-row flex flex-row justify-between hover:bg-gray-300 py-1 px-2";

      const left = document.createElement("div");
      left.className =
        "ft-proj-left flex flex-row gap-1 items-center flex-1";
      const leftTop = document.createElement("div");
      leftTop.className = "flex flex-row gap-1 items-center";
      leftTop.appendChild(createProjectLink(project));
      if (!betaV2Active && project.is_outstanding) {
        leftTop.appendChild(createStars(project.is_outstanding));
      }
      if (betaV2Active && project.occurrence > 0) {
        leftTop.appendChild(createRetryBadge(project.occurrence));
      }
      if (betaV2Active && project.is_outstanding) {
        leftTop.appendChild(createOutstandingBadge(project.is_outstanding));
      }
      left.appendChild(leftTop);
      item.appendChild(left);

      const right = document.createElement("div");
      right.className =
        "ft-proj-right text-xs flex flex-row items-center gap-2" +
        (betaV2Active ? " ft-proj-right-grid" : "");
      right.style.minWidth = "52px";
      const time = document.createElement("span");
      time.className = "ft-proj-date opacity-50";
      time.style.fontFamily = "var(--font-sans)";
      time.textContent = formatDate(project.last_event_date);
      if (betaV2Active) {
        right.appendChild(time);
      } else {
        time.style.display = "inline-block";
        time.style.minWidth = DATE_COLUMN_WIDTH;
        time.style.textAlign = "right";
        right.appendChild(time);
      }
      if (betaV2Active) {
        right.appendChild(
          createGradeBadge(project.final_mark, project.is_validated),
        );
      } else {
        const iconWrap = document.createElement("div");
        renderStatusIcon(iconWrap, project.is_validated);
        right.appendChild(iconWrap);
        const score = document.createElement("span");
        score.className = "ft-proj-score";
        score.style.display = "inline-block";
        score.style.minWidth = SCORE_COLUMN_WIDTH;
        score.style.textAlign = "right";
        score.style.fontFamily = "var(--font-sans)";
        score.textContent = String(project.final_mark);
        right.appendChild(score);
      }
      item.appendChild(right);
      list.appendChild(item);
    }
  }

  container.appendChild(list);

  if (hFull) {
    inner.insertBefore(container, hFull.nextSibling);
  } else {
    inner.appendChild(container);
  }

  if (betaV2Active) tagProjectsCard(card);

  const starTotal = sorted.reduce((sum, p) => sum + (p.is_outstanding || 0), 0);
  if (starTotal > 0) {
    card.querySelector("[data-ft-star-total]")?.remove();
    void injectStarTotalBadge(card, starTotal, "Projects");
  }
}

function paintOwnProjectsCard(card: HTMLElement): void {
  if (!activeOwnCursusId) return;
  const marks = marksCache[activeOwnCursusId];
  if (!marks) return;
  ownInjecting = true;
  try {
    if (betaV2Active) tagProjectsCard(card);
    injectFinishedProjects(card, marks);
  } finally {
    ownInjecting = false;
  }
}

function ensureOwnProjectsObserver(card: HTMLElement): void {
  if (ownCardObserver) return;
  const root =
    card.closest<HTMLElement>(".dash-main") ??
    card.parentElement ??
    document.body;
  ownCardObserver = new MutationObserver(() => {
    if (ownInjecting || ownObserverFrame) return;
    ownObserverFrame = requestAnimationFrame(() => {
      ownObserverFrame = 0;
      if (ownInjecting || !activeOwnCursusId) return;
      const current = findCard("PROJECTS");
      if (!current) return;
      if (ownMarksLoading === activeOwnCursusId) {
        showMarksSkeleton(current);
        return;
      }
      const marks = marksCache[activeOwnCursusId];
      if (!marks) return;
      const hasInjected = !!current.querySelector(`#${INJECTED_ID}`);
      const tagged = current.classList.contains("ft-proj-outer");
      if (
        (marks.length > 0 && !hasInjected) ||
        (betaV2Active && !tagged)
      ) {
        paintOwnProjectsCard(current);
      }
    });
  });
  ownCardObserver.observe(root, { childList: true, subtree: true });
}

async function handleCursusSwitch(cursusId: string) {
  activeOwnCursusId = cursusId;
  const seq = ++ownSwitchSeq;
  const login = cachedLogin;
  const token = cachedToken;
  if (!login || !token) return;

  if (!marksCache[cursusId]) {
    ownMarksLoading = cursusId;
    void waitForCard("PROJECTS").then((card) => {
      if (
        seq === ownSwitchSeq &&
        ownMarksLoading === cursusId &&
        card
      ) {
        showMarksSkeleton(card);
      }
    });
    const fetched = await fetchMarks(login, token, cursusId);
    if (!marksCache[cursusId]) marksCache[cursusId] = fetched;
    if (ownMarksLoading === cursusId) ownMarksLoading = null;
    if (seq !== ownSwitchSeq) return;
  }

  const card = await waitForCard("PROJECTS");
  if (seq !== ownSwitchSeq) return;
  if (!card) {
    removeMarksSkeleton();
    return;
  }
  ensureOwnProjectsObserver(card);
  paintOwnProjectsCard(card);
}

function paintOtherProjectsCard(
  card: HTMLElement,
  marks?: MarkedProject[],
): void {
  const data =
    marks ??
    (otherProjectsLogin && activeOtherCursusId
      ? marksCache[`OTHER_${otherProjectsLogin}_${activeOtherCursusId}`]
      : undefined);
  if (!data) return;
  otherProjectsInjecting = true;
  try {
    if (betaV2Active) tagProjectsCard(card);
    injectFinishedProjects(card, data);
  } finally {
    otherProjectsInjecting = false;
  }
}

function ensureOtherProjectsObserver(card: HTMLElement): void {
  if (otherProjectsObserver) return;
  const root =
    card.closest<HTMLElement>(".dash-main") ??
    card.parentElement ??
    document.body;
  otherProjectsObserver = new MutationObserver(() => {
    if (otherProjectsInjecting || otherProjectsFrame) return;
    otherProjectsFrame = requestAnimationFrame(() => {
      otherProjectsFrame = 0;
      if (otherProjectsInjecting || !otherProjectsLogin || !activeOtherCursusId)
        return;
      const marks =
        marksCache[`OTHER_${otherProjectsLogin}_${activeOtherCursusId}`];
      if (!marks) return;
      const current = findCard("MARKS") ?? findCard("PROJECTS");
      if (!current) return;
      const hasInjected = !!current.querySelector(`#${INJECTED_ID}`);
      const tagged = current.classList.contains("ft-proj-outer");
      if (
        (marks.length > 0 && !hasInjected) ||
        (betaV2Active && !tagged)
      ) {
        paintOtherProjectsCard(current, marks);
      }
    });
  });
  otherProjectsObserver.observe(root, { childList: true, subtree: true });
}

async function injectStarTotalBadge(
  card: HTMLElement,
  total: number,
  title = "Marks",
) {
  const header = Array.from(
    card.querySelectorAll<HTMLElement>(
      ".font-bold.text-black.uppercase.text-sm",
    ),
  ).find((el) => el.textContent?.trim().startsWith(title));
  if (!header || !header.parentElement) return;
  const titleRow = header.parentElement;
  if (titleRow.querySelector("[data-ft-star-total]")) return;

  const theme = await getEffectiveTheme();
  const sortEnabled = await getConfig("PROFILE_PROJECTS_SORT");

  const sortHost = titleRow.querySelector<HTMLElement>(
    "#better-intra-sort-host",
  );

  const badge = document.createElement("span");
  badge.id = "ft-star-total-host";
  badge.dataset.ftStarTotal = "true";
  badge.style.cssText = "display:inline-flex;vertical-align:middle;";
  const root = badge.attachShadow({ mode: "open" });
  const wrap = document.createElement("div");
  wrap.setAttribute("data-theme", theme);
  wrap.style.cssText = "display:flex;align-items:center;";
  const pill = document.createElement("span");
  pill.className = "badge";
  pill.style.pointerEvents = "none";
  pill.style.fontFamily = "var(--font-sans)";
  if (betaV2Active) {
    pill.style.height = "auto";
    pill.style.padding = "5px 10px";
    pill.style.borderRadius = "10px";
    pill.style.backgroundColor =
      "color-mix(in oklab, var(--color-primary) 12%, transparent)";
    pill.style.borderColor =
      "color-mix(in oklab, var(--color-primary) 35%, transparent)";
    pill.style.color = "var(--color-base-content)";
    pill.style.fontSize = "0.8125rem";
    pill.style.fontWeight = "700";
    pill.textContent = `${total} `;
    const starIcon = document.createElement("span");
    starIcon.style.cssText =
      "display:inline-flex;width:15px;height:15px;color:#fbbf24;vertical-align:middle;";
    render(
      html`${unsafeHTML(
        STAR_SVG.replace(
          "<svg",
          '<svg width="15" height="15" style="width:100%;height:100%;fill:currentColor;stroke:currentColor;display:block"',
        ),
      )}`,
      starIcon,
    );
    pill.appendChild(starIcon);
  } else {
    pill.style.height = "1.5rem";
    pill.style.paddingLeft = "0.75rem";
    pill.style.paddingRight = "0.75rem";
    pill.style.backgroundColor = "transparent";
    pill.style.borderColor =
      "color-mix(in oklab, var(--color-base-content) 20%, transparent)";
    pill.style.color = "var(--color-base-content)";
    pill.textContent = `${total} ⭐`;
  }
  wrap.appendChild(pill);
  if (title === "Projects") {
  } else if (sortEnabled) {
    const sep = document.createElement("div");
    sep.style.cssText =
      "width:1px;height:1.25rem;background:var(--color-base-content);opacity:0.25;margin:0 0.5rem;";
    wrap.appendChild(sep);
  }
  adoptSharedStyles(root);
  root.appendChild(wrap);

  if (sortHost) {
    badge.style.marginLeft = "auto";
    sortHost.insertAdjacentElement("beforebegin", badge);
  } else if (title === "Projects") {
    badge.style.marginLeft = "0";
    header.insertAdjacentElement("afterend", badge);
  } else {
    badge.style.marginLeft = "0.5rem";
    header.insertAdjacentElement("afterend", badge);
  }
}

function collectEntries(
  card: HTMLElement,
): { el: HTMLElement; projectsUserId: number }[] {
  const container = card.querySelector<HTMLElement>(".flex.flex-col.gap-2");
  if (!container) return [];
  const items = container.querySelectorAll<HTMLElement>(":scope > div");
  const entries: { el: HTMLElement; projectsUserId: number }[] = [];
  for (let i = 0; i < items.length; i++) {
    const link = items[i].querySelector<HTMLAnchorElement>(
      "a[href*='projects_users']",
    );
    if (!link) continue;
    const match = link.href.match(/projects_users\/(\d+)/);
    if (!match) continue;
    entries.push({ el: items[i], projectsUserId: Number(match[1]) });
  }
  return entries;
}

async function enhanceExistingMarks(
  card: HTMLElement,
  targetLogin: string,
  marks?: MarkedProject[],
): Promise<boolean> {
  let attempts = 0;
  while (attempts < 30) {
    const container = card.querySelector<HTMLElement>(".flex.flex-col.gap-2");
    if (container) {
      const items = container.querySelectorAll<HTMLElement>(":scope > div");
      if (items.length > 0) {
        const entries = collectEntries(card);
        const outstanding = await fetchOutstandingProjects(
          targetLogin,
          marks?.length ?? entries.length,
        );
        let starTotal = 0;
        for (const entry of entries) {
          const count = outstanding[entry.projectsUserId];
          if (!count) continue;
          starTotal += count;

          if (entry.el.querySelector("[data-star-count]")) continue;

          const flexRow = entry.el.querySelector<HTMLElement>(
            ".flex.flex-row.justify-between, .flex.flex-row",
          );
          if (!flexRow) continue;

          const link = flexRow.querySelector("a");
          if (!link) continue;

          const star = createStars(count);
          star.style.marginLeft = "2px";
          link.parentElement?.appendChild(star);
        }

        if (starTotal > 0) await injectStarTotalBadge(card, starTotal);

        if (marks) {
          const marksById = new Map<number, string>();
          for (const m of marks) {
            marksById.set(m.projects_user_id, m.last_event_date);
          }
          let annotated = 0;
          for (const entry of entries) {
            const project = marks?.find(
              (m) => m.projects_user_id === entry.projectsUserId,
            );
            const ts = marksById.get(entry.projectsUserId);
            if (ts) {
              entry.el.setAttribute("data-last-event-date", ts);
              annotated++;
            }
            if (project && project.teams && project.teams.length > 1) {
              const teamDates: Record<string, string> = {};
              for (const team of project.teams) {
                teamDates[team.occurrence] = team.last_event_date;
              }
              entry.el.setAttribute(
                "data-team-dates",
                JSON.stringify(teamDates),
              );
            }
          }

          const showRealDate = await getConfig("PROFILE_MARKS_SHOW_REAL_DATE");
          if (showRealDate) {
            const RELATIVE_RE =
              /^\s*(about|over|almost|nearly)?\s*(\d+|a|an)\s+(second|minute|hour|day|month|year)s?\s+ago\s*$/i;

            const replaceDatesInContainer = (container: HTMLElement) => {
              const walker = document.createTreeWalker(
                container,
                NodeFilter.SHOW_TEXT,
              );
              const toReplace: { node: Text; ts: string }[] = [];
              let node: Text | null;
              while ((node = walker.nextNode() as Text | null)) {
                const text = node.textContent ?? "";
                if (!RELATIVE_RE.test(text)) continue;
                const wrapper = node.parentElement?.closest<HTMLElement>(
                  "[data-last-event-date]",
                );
                if (!wrapper) continue;
                let ts = wrapper.getAttribute("data-last-event-date");
                if (!ts) continue;
                const teamDatesStr = wrapper.getAttribute("data-team-dates");
                if (teamDatesStr) {
                  let searchEl: HTMLElement | null = node.parentElement;
                  while (searchEl && searchEl !== wrapper) {
                    const occMatch = (searchEl.textContent ?? "").match(
                      /#(\d+)/,
                    );
                    if (occMatch) {
                      const teamDates = JSON.parse(teamDatesStr) as Record<
                        string,
                        string
                      >;
                      const teamTs = teamDates[occMatch[1]];
                      if (teamTs) ts = teamTs;
                      break;
                    }
                    searchEl = searchEl.parentElement;
                  }
                }
                toReplace.push({ node, ts });
              }
              for (const { node, ts } of toReplace) {
                node.textContent = formatTooltipDate(ts);
              }
              return toReplace.length;
            };
            replaceDatesInContainer(card);

            const existing = dateObservers.get(card);
            if (existing) existing.disconnect();

            const dateObserver = new MutationObserver((mutations) => {
              for (const m of mutations) {
                if (m.type === "childList") {
                  for (const node of m.addedNodes) {
                    if (node instanceof HTMLElement) {
                      replaceDatesInContainer(node);
                    }
                  }
                } else if (m.type === "attributes") {
                  if (m.target instanceof HTMLElement) {
                    replaceDatesInContainer(m.target);
                  }
                }
              }
            });
            dateObserver.observe(card, {
              childList: true,
              subtree: true,
              attributes: true,
              attributeFilter: ["data-state", "hidden"],
            });
            dateObservers.set(card, dateObserver);
          }
        }

        for (const entry of entries) {
          const row = entry.el.querySelector<HTMLElement>(
            ".flex.flex-row.justify-between.hover\\:bg-gray-300",
          );
          if (row) {
            row.style.paddingTop = "0.25rem";
            row.style.paddingBottom = "0.25rem";
            row.style.paddingLeft = "0.5rem";
            row.style.paddingRight = "0.5rem";
          }

          const btn = entry.el.querySelector("button");
          if (btn) {
            btn.style.fontWeight = "400";
            btn.style.fontSize = "inherit";
            btn.style.fontFamily = "inherit";
            btn.style.color = "inherit";
          }

          const leftSide = entry.el.querySelector<HTMLElement>(
            ".flex.flex-row.gap-1",
          );
          if (!leftSide) continue;
          const link = leftSide.querySelector("a");
          if (!link) continue;
          link.style.fontSize = "0.875rem";

          const rightSide = entry.el.querySelector<HTMLElement>(
            ".text-xs.flex.flex-row.items-center",
          );

          let dateNode: Node | null = null;
          for (const child of [...leftSide.childNodes]) {
            if (child === link) continue;
            if (child instanceof SVGElement) continue;
            if (
              child.nodeType === Node.TEXT_NODE &&
              child.textContent?.trim()
            ) {
              dateNode = child;
              break;
            }
            if (
              child instanceof HTMLElement &&
              !child.classList.contains("ft-proj-stars") &&
              !child.hasAttribute("data-star-count") &&
              !child.textContent?.includes("⭐")
            ) {
              dateNode = child;
              break;
            }
          }

          if (dateNode && rightSide) {
            const dateSpan = document.createElement("span");
            dateSpan.className = "ft-proj-date opacity-50 text-sm";
            dateSpan.style.whiteSpace = "nowrap";
            dateSpan.style.display = "inline-block";
            dateSpan.style.minWidth = DATE_COLUMN_WIDTH;
            dateSpan.style.textAlign = "right";
            dateSpan.style.fontFamily = "var(--font-sans)";
            dateSpan.textContent = dateNode.textContent?.trim() ?? "";
            const ts = entry.el.getAttribute("data-last-event-date");
            if (ts) {
              dateSpan.dataset.tip = formatTooltipDate(ts);
              dateSpan.dataset.tipSize = "12px";
            }
            (dateNode as ChildNode).replaceWith(dateSpan);
            rightSide.prepend(dateSpan);
            if (!rightSide.style.gap) rightSide.style.gap = "0.25rem";
          }

          if (rightSide) {
            let scoreNode: Node | null = null;
            for (const child of [...rightSide.childNodes]) {
              if (child instanceof SVGElement) continue;
              if (
                child instanceof HTMLElement &&
                (child.classList.contains("text-green-500") ||
                  child.classList.contains("text-red-500"))
              )
                continue;
              if (
                child.nodeType === Node.TEXT_NODE &&
                child.textContent?.trim()
              ) {
                scoreNode = child;
              } else if (
                child instanceof HTMLElement &&
                child.textContent?.trim() &&
                !child.querySelector("svg")
              ) {
                scoreNode = child;
              }
            }
            if (scoreNode) {
              const scoreSpan = document.createElement("span");
              scoreSpan.className = "ft-proj-score";
              scoreSpan.style.display = "inline-block";
              scoreSpan.style.minWidth = SCORE_COLUMN_WIDTH;
              scoreSpan.style.textAlign = "right";
              scoreSpan.style.fontFamily = "var(--font-sans)";
              scoreSpan.textContent = scoreNode.textContent?.trim() ?? "";
              (scoreNode as ChildNode).replaceWith(scoreSpan);
            }
          }

          let prevSibling: Node = link;
          for (const child of [...leftSide.childNodes]) {
            if (
              child instanceof HTMLSpanElement &&
              (child.classList.contains("ft-proj-stars") ||
                child.hasAttribute("data-star-count") ||
                child.textContent?.includes("⭐"))
            ) {
              if (child.previousSibling !== prevSibling) {
                (prevSibling as ChildNode).after(child);
              }
              prevSibling = child;
            }
          }
        }

        const sortedEntries = [...container.children] as HTMLElement[];
        sortedEntries.sort((a, b) => {
          const da = a.getAttribute("data-last-event-date") || "";
          const db = b.getAttribute("data-last-event-date") || "";
          return db.localeCompare(da);
        });
        for (const entry of sortedEntries) container.appendChild(entry);

        if (betaV2Active) {
          tagProjectsCard(card);
          styleBetaMarksRows(card);
        }
        card.dataset.ftEntries = String(entries.length);
        card.dataset.ftEnhanced = "true";
        return true;
      }
    }
    await new Promise((r) => requestAnimationFrame(r));
    attempts++;
  }
  return false;
}

export async function initMarks() {
  if (marksInitialized) return;

  const showMarks = await getConfig("PROFILE_SHOW_MARKS");
  if (!showMarks) return;

  if (!IS_PROFILE_V3) return;

  betaV2Active = await isBetaV2Active();
  if (betaV2Active) injectProjectsCardStyles();

  const isOwnProfile = location.pathname === "/";
  if (isOwnProfile) {
    if (ownProfileLoading) return;
    ownProfileLoading = true;

    const pageLogin = getLoginFromPage();
    const profileLogin = (await getCloudLogin()) || pageLogin;
    if (!profileLogin) {
      ownProfileLoading = false;
      return;
    }

    // The card is claimed before the requests start: as soon as intra has
    // rendered it, the placeholder rows take the space the marks will occupy.
    const cardPromise = waitForCard("PROJECTS");
    void cardPromise.then((card) => card && showMarksSkeleton(card));
    observeCursusSelection();

    const token = await waitForIntrapyToken(15000);
    if (!token) {
      removeMarksSkeleton();
      ownProfileLoading = false;
      return;
    }

    cachedLogin = profileLogin;
    cachedToken = token;

    document.addEventListener("42_CURSUS_ID", ((e: CustomEvent) => {
      const cursusId =
        e.detail || sessionStorage.getItem("ft_active_cursus_id") || "21";
      if (ownProfileLoading) {
        pendingOwnCursusId = cursusId;
        return;
      }
      void handleCursusSwitch(cursusId);
    }) as EventListener);

    const cursusId = await waitForCursusId(10000);
    activeOwnCursusId = cursusId;
    if (!marksCache[cursusId]) {
      marksCache[cursusId] = await fetchMarks(profileLogin, token, cursusId);
    }

    const card = await cardPromise;
    if (card) {
      ensureOwnProjectsObserver(card);
      paintOwnProjectsCard(card);
    } else {
      removeMarksSkeleton();
    }

    marksInitialized = true;
    ownProfileLoading = false;
    const pending = pendingOwnCursusId;
    pendingOwnCursusId = null;
    if (pending && pending !== activeOwnCursusId) {
      void handleCursusSwitch(pending);
    }
  } else {
    const targetLogin = location.pathname.split("/")[2];
    if (!targetLogin) return;

    if (otherProfileRunning) return;

    otherProjectsLogin = targetLogin;
    observeCursusSelection();
    if (betaV2Active) {
      const projectsCard = findCard("PROJECTS");
      if (projectsCard) tagProjectsCard(projectsCard);
      else
        void waitForCard("PROJECTS").then((c) => {
          if (c) tagProjectsCard(c);
        });
    }

    const card = await waitForCard("MARKS");
    if (!card) return;
    if (betaV2Active) tagProjectsCard(card);

    otherProfileRunning = true;
    let marksData: MarkedProject[] | undefined;
    const token = await waitForIntrapyToken(15000);
    const cursusId = token ? await waitForCursusId(10000) : null;
    if (token && cursusId) {
      activeOtherCursusId = cursusId;
      const key = `OTHER_${targetLogin}_${cursusId}`;
      if (!marksCache[key]) {
        marksCache[key] = await fetchMarks(
          targetLogin,
          token,
          cursusId,
          targetLogin,
        );
      }
      marksData = marksCache[key];
    }

    if (betaV2Active) {
      ensureOtherProjectsObserver(card);
      if (marksData) paintOtherProjectsCard(card, marksData);
    }

    if (token) {
      document.addEventListener("42_CURSUS_ID", ((e: CustomEvent) => {
        const nextCursus =
          e.detail || sessionStorage.getItem("ft_active_cursus_id") || "21";
        void (async () => {
          activeOtherCursusId = nextCursus;
          const key = `OTHER_${targetLogin}_${nextCursus}`;
          if (!marksCache[key]) {
            marksCache[key] = await fetchMarks(
              targetLogin,
              token,
              nextCursus,
              targetLogin,
            );
          }
          const nextMarks = marksCache[key];
          marksData = nextMarks;
          if (betaV2Active) {
            const targetCard = findCard("MARKS") ?? findCard("PROJECTS");
            if (targetCard) {
              ensureOtherProjectsObserver(targetCard);
              if (nextMarks) paintOtherProjectsCard(targetCard, nextMarks);
            }
          } else {
            const nextMarksCard = findCard("MARKS");
            if (nextMarksCard) {
              await enhanceExistingMarks(nextMarksCard, targetLogin, nextMarks);
            }
          }
        })();
      }) as EventListener);
    }

    if (betaV2Active) {
      otherProfileRunning = false;
      marksInitialized = true;
      return;
    }

    const enhanced = await enhanceExistingMarks(card, targetLogin, marksData);
    otherProfileRunning = false;
    if (!enhanced) {
      marksInitialized = true;
      return;
    }

    marksInitialized = true;

    const sidebar = card.closest(".w-full")
      ?.previousElementSibling as HTMLElement | null;
    const wrapper = sidebar?.nextElementSibling as HTMLElement | null;
    if (wrapper) {
      let enhancing = false;
      const observer = new MutationObserver(() => {
        if (enhancing) return;
        const marksCard = findCard("MARKS");
        if (!marksCard || !wrapper.contains(marksCard)) return;
        if (betaV2Active) {
          // Disconnect while restyling so our own DOM edits cannot retrigger
          // this observer in a loop (which can freeze Firefox on expand).
          observer.disconnect();
          try {
            styleBetaMarksRows(marksCard);
          } finally {
            observer.observe(wrapper, { childList: true, subtree: true });
          }
        }
        const lastCount = Number(marksCard.dataset.ftEntries || 0);
        const currentCount = collectEntries(marksCard).length;
        if (currentCount <= lastCount) return;
        enhancing = true;
        void enhanceExistingMarks(marksCard, targetLogin, marksData).finally(
          () => {
            enhancing = false;
          },
        );
      });
      observer.observe(wrapper, { childList: true, subtree: true });
      sidebarObservers.push(observer);

      window.addEventListener(
        "pagehide",
        () => {
          for (const obs of sidebarObservers) obs.disconnect();
          sidebarObservers.length = 0;
        },
        { once: true },
      );
    }
  }
}
