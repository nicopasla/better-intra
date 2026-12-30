import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { getConfig } from "../../config.ts";
import { waitFor } from "../../utils/wait-for.ts";
import { getCloudLogin } from "../account/account.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import { formatAbsoluteDate, parseIntraDate } from "../../utils/dates.ts";
import {
  INTRAPY_BASE,
  intrapyFetch,
  waitForIntrapyToken,
} from "../../utils/intrapy.ts";
import { INTRA_FONT } from "../logtime/constants.ts";
import CHECK_CIRCLE_SVG from "../../assets/svg/check-circle.svg?raw";
import TROPHY_SVG from "../../assets/svg/trophy.svg?raw";
import { isBetaV2Active } from "../beta/features.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";
import {
  SCHOOL_BADGES_REPO_URL,
  SCHOOL_BADGE_TOTAL,
  earnedSchoolBadges,
  type SchoolBadge,
  type SchoolBadgeTier,
} from "./school-badges.ts";
import { waitForCursusId } from "./marks.ts";

interface Achievement {
  name: string;
  achieved_at: string;
  description: string;
  svg: string;
}

/** An achievement icon is either inline SVG markup (fetched inlined) or a URL
 *  the browser can load itself. */
export type AchievementIcon =
  | { kind: "inline"; markup: string }
  | { kind: "url"; url: string };


const STYLE_ID = "ft-achievements-card-style";

function injectAchievementCardStyles(): void {
  const CSS = `
    .ft-ach-outer { overflow: hidden !important; }
    .ft-ach-card {
      height: 100%;
      min-height: 0;
      padding: 0;
      border: 0;
      background: transparent;
      gap: 8px;
      overflow: hidden;
    }
    .ft-ach-header {
      flex: none !important;
      margin-bottom: 0 !important;
      padding-bottom: 8px;
      gap: 10px !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }
    .ft-ach-other-profile .ft-ach-title {
      display: none !important;
    }

    .ft-ach-title {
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
    }
    .ft-ach-actions {
      gap: 6px !important;
      margin-left: auto !important;
      justify-content: flex-end;
      align-items: center !important;
    }
    .ft-ach-actions > a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2.25rem;
      padding: 0 12px !important;
      border-radius: 10px !important;
      border: 1px solid color-mix(in srgb, currentColor 16%, transparent) !important;
      background-color: color-mix(in srgb, currentColor 5%, transparent) !important;
      color: inherit !important;
      font-size: 0.8125rem !important;
      font-weight: 600 !important;
      line-height: 1.2 !important;
      letter-spacing: 0;
      text-transform: none !important;
    }
    .ft-ach-actions > a:hover {
      background-color: color-mix(in srgb, currentColor 12%, transparent) !important;
      opacity: 1 !important;
    }
    .ft-ach-card > .h-full,
    .ft-ach-scroll {
      flex: 1 1 auto;
      height: auto !important;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 14px;
      scrollbar-gutter: stable;
      scrollbar-width: thin;
    }
    .ft-ach-card #ft-achievements-injected > .grid {
      gap: 8px !important;
      margin-top: 0 !important;
    }
    .ft-ach-card #ft-achievements-injected > .grid > div {
      border: 1px solid color-mix(in srgb, currentColor 14%, transparent) !important;
      border-radius: 10px !important;
      background-color: color-mix(in srgb, currentColor 3%, transparent) !important;
      height: auto !important;
      min-height: 5.5rem;
      overflow: hidden;
    }
    .ft-ach-card #ft-achievements-injected > .grid > div > div:last-child {
      background-color: color-mix(in srgb, currentColor 6%, transparent) !important;
    }
    .ft-ach-card #ft-achievements-injected .text-neutral-400 {
      color: inherit !important;
      opacity: 0.55;
    }

    .ft-ach-tabs {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 4px;
    }
    .ft-ach-tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 1.875rem;
      min-height: 1.875rem;
      padding: 0 8px;
      border-radius: 10px;
      border: 3px solid color-mix(in srgb, currentColor 20%, transparent);
      background-color: transparent;
      color: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color 120ms ease,
        border-color 120ms ease,
        color 120ms ease;
    }
    .ft-ach-tab:hover {
      background-color: color-mix(in srgb, currentColor 10%, transparent);
    }
    .ft-ach-tab.is-active {
      border-color: color-mix(in srgb, #22c55e 55%, transparent);
      background-color: color-mix(in srgb, #22c55e 10%, transparent);
      color: color-mix(
        in oklab,
        #22c55e 75%,
        hsl(var(--foreground, 213 31% 91%))
      );
    }
    .ft-ach-tab-count {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-variant-numeric: tabular-nums;
    }
    .ft-ach-tab-current {
      font-size: 0.875rem;
      font-weight: 700;
    }
    .ft-ach-tab-sep,
    .ft-ach-tab-total {
      font-size: 0.75rem;
      font-weight: 600;
      opacity: 0.6;
    }
    .ft-ach-tab-label {
      font-size: 0.75rem;
      font-weight: 600;
    }
    .ft-ach-school-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 8px;
      margin-top: 4px;
    }
    .ft-ach-school-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0;
      padding: 0;
      overflow: hidden;
      border-radius: 10px;
      border: 2px solid color-mix(in srgb, currentColor 16%, transparent);
      background-color: color-mix(in srgb, currentColor 3%, transparent);
      color: inherit;
      text-decoration: none;
      transition:
        background-color 120ms ease,
        transform 120ms ease;
    }
    .ft-ach-school-card:hover {
      background-color: color-mix(in srgb, currentColor 7%, transparent);
      transform: translateY(-1px);
    }
    .ft-ach-school-card.is-project {
      border-color: #a855f7;
      background-color: color-mix(in oklab, #a855f7 7%, transparent);
    }
    .ft-ach-school-card.is-bonus {
      border-color: #eab308;
      background-color: color-mix(in oklab, #eab308 7%, transparent);
    }
    .ft-ach-school-card.is-exam {
      border-color: #06b6d4;
      background-color: color-mix(in oklab, #06b6d4 7%, transparent);
    }
    .ft-ach-school-card img {
      flex: 1 1 auto;
      width: 100%;
      height: 100%;
      min-height: 0;
      aspect-ratio: 1;
      object-fit: cover;
      display: block;
    }
    .ft-ach-school-note {
      margin: 8px 0 0;
      font-size: 0.6875rem;
      opacity: 0.5;
    }
    .ft-ach-school-note a {
      color: inherit;
      text-decoration: underline;
    }
    .ft-ach-school-empty {
      padding: 16px 0;
      font-size: 0.8125rem;
      opacity: 0.6;
      text-align: center;
    }

    .ft-ach-lightbox {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(4px);
    }
    .ft-ach-lightbox-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      max-width: 100%;
      max-height: 100%;
      padding: 24px;
      border-radius: 16px;
      border: 1px solid hsl(var(--border, 220 20% 18%));
      background: hsl(var(--card, 220 20% 10%));
      color: hsl(var(--foreground, 213 31% 91%));
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .ft-ach-lightbox-card img {
      width: min(78vmin, 560px);
      height: min(78vmin, 560px);
      object-fit: contain;
      display: block;
    }
    .ft-ach-lightbox-close {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border-radius: 9999px;
      border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
    }
    .ft-ach-lightbox-close:hover {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
  `;
  const existing = document.getElementById(STYLE_ID);
  if (existing) existing.textContent = CSS;
  else ensureDocumentStyle(STYLE_ID, CSS);
}

function tagAchievementCard(card: HTMLElement): void {
  const inner = card.querySelector<HTMLElement>(
    ".flex.flex-col.w-full.h-full",
  );
  if (!inner) return;
  const outer =
    card.closest<HTMLElement>(".bg-white.md\\:h-96") ?? card;
  outer.classList.add("ft-ach-outer");
  if (location.pathname.startsWith("/users/")) {
    outer.classList.add("ft-ach-other-profile");
  }
  inner.classList.add("ft-ach-card");
  const header = inner.firstElementChild;
  if (header instanceof HTMLElement) {
    header.classList.add("ft-ach-header");
    const title = header.firstElementChild;
    if (title instanceof HTMLElement) title.classList.add("ft-ach-title");
    const actions = header.children[1];
    if (actions instanceof HTMLElement) actions.classList.add("ft-ach-actions");
  }
  const scroll = inner.children[1];
  if (scroll instanceof HTMLElement) scroll.classList.add("ft-ach-scroll");
}

const INJECTED_ID = "ft-achievements-injected";
let achievementsInitialized = false;
let betaV2Active = false;
let lastInjectedLogin: string | null = null;

/** The intrapy API returns `svg` either as markup or as a URL, sometimes
 *  relative to the intrapy host. Resolve it to a source we can render. */
export function resolveAchievementIconSource(
  value: string | null | undefined,
): AchievementIcon | null {
  const source = (value ?? "").trim();
  if (!source) return null;
  if (source.startsWith("<")) return { kind: "inline", markup: source };

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(source);
  const url = hasScheme
    ? source
    : source.startsWith("//")
      ? `https:${source}`
      : `${INTRAPY_BASE}${source.startsWith("/") ? "" : "/"}${source}`;
  return { kind: "url", url };
}

/** Sizes an SVG for the 45×45 icon box without touching its children: the old
 *  blanket `width|height` attribute strip also hit `<rect>`/`<image>`/`<mask>`
 *  nodes and left shape-based icons blank. */
export function normalizeAchievementSvg(markup: string): string {
  const source = markup.trim();
  if (!source.startsWith("<")) return markup;
  try {
    const doc = new DOMParser().parseFromString(source, "image/svg+xml");
    const root = doc.documentElement;
    if (!root || root.nodeName.toLowerCase() !== "svg") return markup;

    const dimension = (name: string): number => {
      const raw = (root.getAttribute(name) ?? "").trim();
      const match = /^(\d+(?:\.\d+)?)(?:px)?$/i.exec(raw);
      return match ? Number.parseFloat(match[1]) : 0;
    };
    const width = dimension("width");
    const height = dimension("height");
    if (!root.getAttribute("viewBox") && width > 0 && height > 0) {
      root.setAttribute("viewBox", `0 0 ${width} ${height}`);
    }
    root.setAttribute("width", "100%");
    root.setAttribute("height", "100%");
    return new XMLSerializer().serializeToString(root);
  } catch {
    return markup;
  }
}

/** Bearer-protected intrapy assets are fetched and inlined; anything else is
 *  left to the browser as an `<img>`, which bypasses CORS and carries the intra
 *  session cookie (a bare cross-origin `fetch` carries neither). */
async function loadIcon(
  value: string,
  token: string,
): Promise<AchievementIcon | null> {
  const resolved = resolveAchievementIconSource(value);
  if (!resolved) return null;
  if (resolved.kind === "inline") {
    return { kind: "inline", markup: normalizeAchievementSvg(resolved.markup) };
  }
  if (!resolved.url.startsWith(INTRAPY_BASE)) return resolved;

  try {
    const res = await fetch(resolved.url, {
      headers: { Authorization: token },
      credentials: "include",
    });
    if (res.ok) {
      const text = await res.text();
      if (text.trim().startsWith("<")) {
        return { kind: "inline", markup: normalizeAchievementSvg(text) };
      }
    }
    console.warn("[achievements] icon fetch failed", resolved.url, res.status);
  } catch (e) {
    console.warn("[achievements] icon fetch error", resolved.url, e);
  }
  return resolved;
}

async function fetchAchievements(
  login: string,
  token: string,
): Promise<Achievement[]> {
  const data = await intrapyFetch<Achievement[]>(
    `/api/v1/users/${login}/achievements`,
    token,
  );
  return Array.isArray(data) ? data : [];
}

function formatDate(dateStr: string): string {
  return formatAbsoluteDate(dateStr, "short");
}

function findCard(): HTMLElement | null {
  for (const card of document.querySelectorAll<HTMLElement>(
    ".bg-white.md\\:h-96",
  )) {
    const label = card
      .querySelector("[class*='uppercase']")
      ?.textContent?.trim()
      .toUpperCase();
    if (label === "LAST ACHIEVEMENTS" || label === "ACHIEVEMENTS")
      return card;
  }
  return null;
}

function renderIcon(
  icon: AchievementIcon | undefined,
  failed: boolean,
  onError: () => void,
) {
  if (failed) {
    return html`<div
      class="w-10 h-10 flex items-center justify-center text-neutral-400"
      aria-hidden="true"
    >
      ${unsafeHTML(TROPHY_SVG.replace("<svg", '<svg width="32" height="32"'))}
    </div>`;
  }
  if (!icon) {
    return html`<div
      class="w-8 h-8 bg-zinc-200 rounded-sm animate-pulse"
    ></div>`;
  }
  if (icon.kind === "inline") {
    return html`<div style="width:45px;height:45px">
      ${unsafeHTML(icon.markup)}
    </div>`;
  }
  return html`<img
    src="${icon.url}"
    alt=""
    width="45"
    height="45"
    style="width:45px;height:45px;object-fit:contain"
    @error=${onError}
  />`;
}

let activeAchievementsTab: "native" | "school" = "native";

const TIER_CLASS: Record<SchoolBadgeTier, string> = {
  project: "is-project",
  bonus: "is-bonus",
  exam: "is-exam",
};

let activeLightbox: HTMLElement | null = null;
let lightboxKeyHandler: ((e: KeyboardEvent) => void) | null = null;

function closeSchoolBadgeLightbox(): void {
  if (lightboxKeyHandler) {
    document.removeEventListener("keydown", lightboxKeyHandler);
    lightboxKeyHandler = null;
  }
  activeLightbox?.remove();
  activeLightbox = null;
}

function openSchoolBadgeLightbox(badge: SchoolBadge): void {
  closeSchoolBadgeLightbox();
  const backdrop = document.createElement("div");
  backdrop.className = "ft-ach-lightbox";
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeSchoolBadgeLightbox();
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeSchoolBadgeLightbox();
  };
  lightboxKeyHandler = onKey;
  document.addEventListener("keydown", onKey);
  render(
    html`
      <div class="ft-ach-lightbox-card">
        <button
          type="button"
          class="ft-ach-lightbox-close"
          aria-label="Close"
          @click="${closeSchoolBadgeLightbox}"
        >
          ✕
        </button>
        <img src="${badge.url}" alt="${badge.label}" />
      </div>
    `,
    backdrop,
  );
  document.body.appendChild(backdrop);
  activeLightbox = backdrop;
}

function renderSchoolBadges(badges: SchoolBadge[]) {
  if (badges.length === 0) {
    return html`<p class="ft-ach-school-empty">No school badges yet.</p>`;
  }
  return html`
    <div class="ft-ach-school-grid">
      ${badges.map(
        (badge) =>
          html`<a
            class="ft-ach-school-card ${TIER_CLASS[badge.tier]}"
            href="${badge.url}"
            target="_blank"
            rel="noopener noreferrer"
            title="${badge.label}"
            @click="${(e: Event) => {
              e.preventDefault();
              openSchoolBadgeLightbox(badge);
            }}"
          >
            <img
              src="${badge.url}"
              alt="${badge.label}"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
            />
          </a>`,
      )}
    </div>
    <p class="ft-ach-school-note">
      Badges from
      <a
        href="${SCHOOL_BADGES_REPO_URL}"
        target="_blank"
        rel="noopener noreferrer"
        >SaraFreitas-dev/42_School_Badges</a
      >
    </p>
  `;
}

function renderList(
  achievements: Achievement[],
  icons: Map<string, AchievementIcon>,
  failed: Set<string>,
  onIconError: (svg: string) => void,
) {
  return html`<div
    class="grid gap-4 mt-4"
    style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))"
  >
    ${achievements.map(
      (a) =>
        html` <div
          class="w-full border-2 border-neutral-200 flex flex-row justify-between rounded-sm h-24"
        >
          <div class="p-3 flex flex-row justify-between w-full items-center">
            <div class="flex flex-col min-w-0 flex-1">
              <h1 class="text-base font-medium leading-none">${a.name}</h1>
              <p
                class="text-xs max-h-10 overflow-y-auto text-neutral-400 pt-2"
                style="scrollbar-width:none"
              >
                ${a.description}
              </p>
            </div>
            <div class="pt-1 flex flex-row gap-1 shrink-0 ml-3">
              <div>
                <span
                  class="size-6 flex items-center justify-center"
                  style="color: hsl(var(--legacy-main))"
                  >${unsafeHTML(CHECK_CIRCLE_SVG)}</span
                >
              </div>
              <div>
                <p class="font-bold text-legacy-main">Achieved</p>
                <p>${formatDate(a.achieved_at)}</p>
              </div>
            </div>
          </div>
          <div class="bg-zinc-100 w-20 grid place-items-center shrink-0">
            ${renderIcon(
              icons.get(a.svg),
              failed.has(a.svg),
              () => onIconError(a.svg),
            )}
          </div>
        </div>`,
    )}
  </div>`;
}

interface MarkedProjectLite {
  project_name?: string;
  project_slug?: string;
  final_mark?: number | null;
  is_validated?: boolean;
  last_event_date?: string;
}

async function fetchSchoolBadges(
  login: string,
  token: string,
): Promise<SchoolBadge[]> {
  try {
    const cursusId = await waitForCursusId(4000);
    const data = await intrapyFetch<MarkedProjectLite[]>(
      `/api/v1/users/${login}/projects/marked?cursus_id=${cursusId}`,
      token,
    );
    if (!Array.isArray(data)) return [];
    return earnedSchoolBadges(
      data.map((p) => ({
        name: p.project_name ?? "",
        slug: p.project_slug ?? null,
        finalMark: p.final_mark ?? null,
        validated: p.is_validated === true,
        markedAt: p.last_event_date ?? null,
      })),
    );
  } catch {
    return [];
  }
}

function inject(
  achievements: Achievement[],
  token: string,
  schoolBadges: SchoolBadge[],
) {
  const existing = document.getElementById(INJECTED_ID);
  const card = findCard();
  if (!card) {
    if (existing) existing.remove();
    return;
  }

  if (
    card.dataset.ftAchInjected === (lastInjectedLogin ?? "") &&
    document.getElementById(INJECTED_ID) &&
    card.contains(document.getElementById(INJECTED_ID))
  ) {
    return;
  }
  card.dataset.ftAchInjected = lastInjectedLogin ?? "";

  if (betaV2Active) {
    injectAchievementCardStyles();
    tagAchievementCard(card);
    const titleEl = card.querySelector<HTMLElement>(
      ".font-bold.text-black.uppercase.text-sm",
    );
    if (
      titleEl &&
      titleEl.textContent?.trim().toUpperCase() === "LAST ACHIEVEMENTS"
    ) {
      titleEl.textContent = "Achievements";
    }
  }

  const grid = card.querySelector<HTMLElement>(
    ":scope .h-full .grid, :scope .grid",
  );
  const area = grid?.parentElement;
  if (!area) return;

  if (existing) {
    if (grid) grid.style.display = "";
    existing.remove();
  }
  if (grid) grid.style.display = "none";

  const container = document.createElement("div");
  container.id = INJECTED_ID;
  container.style.cssText = `font-family: ${INTRA_FONT};`;

  let nativeTab: HTMLButtonElement | null = null;
  let schoolTab: HTMLButtonElement | null = null;
  if (betaV2Active) {
    card.querySelector(".ft-ach-tabs")?.remove();
    const tabs = document.createElement("div");
    tabs.className = "ft-ach-tabs";
    nativeTab = document.createElement("button");
    nativeTab.type = "button";
    nativeTab.className = "ft-ach-tab";
    render(
      html`<span class="ft-ach-tab-count"
          ><span class="ft-ach-tab-current">${achievements.length}</span></span
        ><span class="ft-ach-tab-label">Intra</span>`,
      nativeTab,
    );
    schoolTab = document.createElement("button");
    schoolTab.type = "button";
    schoolTab.className = "ft-ach-tab";
    render(
      html`<span class="ft-ach-tab-count"
          ><span class="ft-ach-tab-current">${schoolBadges.length}</span
          ><span class="ft-ach-tab-sep">/</span
          ><span class="ft-ach-tab-total">${SCHOOL_BADGE_TOTAL}</span></span
        ><span class="ft-ach-tab-label">School badges</span>`,
      schoolTab,
    );
    tabs.append(nativeTab, schoolTab);
    const titleEl = card.querySelector<HTMLElement>(".ft-ach-title");
    titleEl?.insertAdjacentElement("afterend", tabs);

    nativeTab.addEventListener("click", () => {
      activeAchievementsTab = "native";
      paint();
    });
    schoolTab.addEventListener("click", () => {
      activeAchievementsTab = "school";
      paint();
    });
  }

  const icons = new Map<string, AchievementIcon>();
  const failed = new Set<string>();
  const paint = () => {
    nativeTab?.classList.toggle(
      "is-active",
      activeAchievementsTab === "native",
    );
    schoolTab?.classList.toggle(
      "is-active",
      activeAchievementsTab === "school",
    );
    render(
      betaV2Active && activeAchievementsTab === "school"
        ? renderSchoolBadges(schoolBadges)
        : renderList(achievements, icons, failed, markFailed),
      container,
    );
  };
  const markFailed = (value: string) => {
    if (failed.has(value)) return;
    failed.add(value);
    paint();
  };
  const load = (a: Achievement) => {
    if (icons.has(a.svg) || failed.has(a.svg)) return;
    loadIcon(a.svg, token)
      .then((icon) => {
        if (icon) icons.set(a.svg, icon);
        else failed.add(a.svg);
        paint();
      })
      .catch(() => {
        failed.add(a.svg);
        paint();
      });
  };
  for (const a of achievements) load(a);
  paint();
  area.appendChild(container);
}

let achievementsObserver: MutationObserver | null = null;
let achievementsScanScheduled = false;

async function tryInject(
  achievements: Achievement[],
  token: string,
  schoolBadges: SchoolBadge[],
) {
  const sorted = [...achievements].sort(
    (a, b) =>
      parseIntraDate(b.achieved_at).getTime() -
      parseIntraDate(a.achieved_at).getTime(),
  );
  const attempt = () => {
    const card = findCard();
    if (!card) return false;
    if (
      card.dataset.ftAchInjected === (lastInjectedLogin ?? "") &&
      card.querySelector(`#${INJECTED_ID}`)
    ) {
      return true;
    }
    inject(sorted, token, betaV2Active ? schoolBadges : []);
    return true;
  };

  await waitFor(attempt, 1000);

  if (!achievementsObserver) {
    achievementsObserver = new MutationObserver(() => {
      if (achievementsScanScheduled) return;
      achievementsScanScheduled = true;
      window.setTimeout(() => {
        achievementsScanScheduled = false;
        attempt();
      }, 80);
    });
    achievementsObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
}

export async function initAchievements() {
  if (!(await getConfig("PROFILE_SHOW_ACHIEVEMENTS"))) return;
  if (
    !IS_PROFILE_V3 ||
    !(
      location.pathname === "/" ||
      location.pathname.startsWith("/users/")
    )
  )
    return;

  betaV2Active = await isBetaV2Active();
  const pathLogin = location.pathname.startsWith("/users/")
    ? location.pathname.split("/").filter(Boolean)[1] ?? null
    : null;
  const pageLogin = getLoginFromPage();
  const login = pathLogin || (await getCloudLogin()) || pageLogin;
  if (!login) return;
  if (achievementsInitialized && login === lastInjectedLogin) return;

  const token = await waitForIntrapyToken(30000);
  if (!token) return;
  achievementsInitialized = true;
  lastInjectedLogin = login;

  const [achievements, schoolBadges] = await Promise.all([
    fetchAchievements(login, token),
    betaV2Active ? fetchSchoolBadges(login, token) : Promise.resolve([]),
  ]);
  if (achievements.length === 0 && schoolBadges.length === 0) return;

  await tryInject(achievements, token, schoolBadges);
}
