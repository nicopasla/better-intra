import { getConfig } from "../../config.ts";
import { CLUSTERS, getClusterData } from "../clusters/clusters.data.ts";
import { openClusterDialog } from "../clusters/map-dialog.ts";
import { adoptShadowCss } from "../../utils/shadow-styles.ts";
import { toHex } from "../../utils/color.ts";
import { bindTooltips } from "../../utils/tooltip.ts";
import { getIsLight } from "./theme/theme-manager.ts";
import ARROW_SHARE_SVG from "../../assets/svg/arrow_share.svg?raw";
import WALLET_SVG from "../../assets/svg/wallet.svg?raw";
import { initShortcutButtons, initFriendBadge } from "./personal-info.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";

const PROFILE_CARD_CLASS = "ft-profile-card";
const SHADOW_HOST_ID = "profile-badges-shadow";
const INFO_CARD_ID = "ft-info-card";

let _badgeTheme: string = "dark";
let _cursusListenerInitialized = false;

let _exactLogin: string | null = null;
let _exactRunPromise: Promise<void> | null = null;
const _exactAttempted = new Set<string>();
const _exactTries = new Map<string, number>();
const _exactCache = new Map<string, string>();

/** Reads the exact number from a Radix tooltip by briefly opening its trigger. */
async function readTooltipExact(trigger: HTMLElement): Promise<string | null> {
  const pointerInit: PointerEventInit = {
    bubbles: true,
    cancelable: true,
    pointerType: "mouse",
    pointerId: 1,
    isPrimary: true,
    button: -1,
    buttons: 0,
  };
  const pointer = (type: string, bubbles = true) => {
    try {
      trigger.dispatchEvent(
        new PointerEvent(type, { ...pointerInit, bubbles }),
      );
    } catch {
      // ignore
    }
  };
  const mouse = (type: string, bubbles: boolean) =>
    trigger.dispatchEvent(
      new MouseEvent(type, {
        bubbles,
        cancelable: true,
        button: -1,
        buttons: 0,
      }),
    );

  // Focus opens the tooltip immediately (Radix opens on focus, no hover delay).
  try {
    trigger.focus({ preventScroll: true });
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    trigger.dispatchEvent(new FocusEvent("focus", { bubbles: false }));
  } catch {
    // ignore
  }

  pointer("pointerenter", false);
  pointer("pointerover", true);
  pointer("pointermove", true);
  mouse("mouseenter", false);
  mouse("mouseover", true);
  mouse("mousemove", true);

  let text: string | null = null;
  try {
    const deadline = Date.now() + 600;
    while (Date.now() < deadline) {
      const exact = readTriggerTooltip(trigger);
      if (exact) {
        text = exact;
        break;
      }
      await new Promise((r) => setTimeout(r, 40));
    }
  } finally {
    pointer("pointerleave", false);
    pointer("pointerout", true);
    mouse("mouseleave", false);
    mouse("mouseout", true);
    try {
      trigger.blur();
    } catch {
      // ignore
    }
  }
  return text;
}

/** Extracts the numeric text from the tooltip bound to a specific trigger. */
function readTriggerTooltip(trigger: HTMLElement): string | null {
  const id = trigger.getAttribute("aria-describedby");
  if (id) {
    const el = document.getElementById(id);
    if (el) {
      const raw = (el.textContent ?? "").trim();
      if (/\d/.test(raw)) return raw;
    }
  }
  // Fallback only when this trigger itself is open, so a stale tooltip from
  // another stat can't be misattributed.
  const state = trigger.getAttribute("data-state");
  if (state === "open" || state === "delayed-open") {
    const el = document.querySelector<HTMLElement>('[role="tooltip"]');
    const raw = (el?.textContent ?? "").trim();
    if (/\d/.test(raw)) return raw;
  }
  return null;
}

/** True when a stat value is abbreviated for display (e.g. "4.1k", "1.2M"). */
function isAbbreviated(value: string): boolean {
  return /\d\s*[kKmM]\b/.test(value) || /\d[.,]\d+\s*[kKmM]$/.test(value);
}

/** Patches a stat's exact value into both the info card badge and the native stats bar. */
function setStatValue(label: string, text: string): void {
  const target = label.trim();

  const wrapper = document
    .getElementById(SHADOW_HOST_ID)
    ?.shadowRoot?.getElementById(INFO_CARD_ID);
  wrapper?.querySelectorAll<HTMLElement>("[data-ft-badge]").forEach((badge) => {
    const badgeLabel = badge.querySelector<HTMLElement>(".label");
    const labelText =
      badgeLabel?.dataset.ftLabel ?? badgeLabel?.textContent?.trim() ?? "";
    if (labelText !== target) return;
    const value = badge.querySelector<HTMLElement>(".value");
    if (value) value.textContent = text;
  });

  const statsBar = document.querySelector<HTMLElement>(".border-t-neutral-600");
  if (!statsBar) return;
  for (const child of statsBar.children) {
    const el = child as HTMLElement;
    const nodes = el.querySelectorAll<HTMLElement>("b, span, strong");
    if (nodes.length < 2) continue;
    if ((nodes[0].textContent?.trim() ?? "") !== target) continue;
    const valueEl = nodes[nodes.length - 1];
    if (valueEl && valueEl.textContent !== text) valueEl.textContent = text;
    return;
  }
}

function buildExactPending(): {
  label: string;
  value: string;
  trigger: HTMLElement;
}[] {
  const statsBar = document.querySelector<HTMLElement>(".border-t-neutral-600");
  const pending: { label: string; value: string; trigger: HTMLElement }[] = [];
  if (!statsBar) return pending;
  for (const child of statsBar.children) {
    const el = child as HTMLElement;
    const nodes = el.querySelectorAll<HTMLElement>("b, span, strong");
    if (nodes.length < 2) continue;
    const label = nodes[0].textContent?.trim() ?? "";
    const value = nodes[nodes.length - 1].textContent?.trim() ?? "";
    if (!label || !value || _exactAttempted.has(label)) continue;
    if (!isAbbreviated(value)) continue;

    const valueNode = nodes[nodes.length - 1];
    const explicit = el.matches("[data-state]")
      ? el
      : el.querySelector<HTMLElement>("[data-state]");
    pending.push({ label, value, trigger: explicit ?? valueNode ?? el });
  }
  return pending;
}

/** Reads the exact (un-rounded) value of each stats-bar stat from its native tooltip. */
function enrichExactStats(): Promise<void> {
  if (_exactRunPromise) return _exactRunPromise;
  _exactRunPromise = runExactEnrichment().finally(() => {
    _exactRunPromise = null;
  });
  return _exactRunPromise;
}

async function runExactEnrichment(): Promise<void> {
  const login = getLoginFromPage();
  if (_exactLogin !== login) {
    _exactLogin = login;
    _exactAttempted.clear();
    _exactTries.clear();
    _exactCache.clear();
  }

  const started = Date.now();
  while (Date.now() - started < 3000) {
    const pending = buildExactPending();
    if (pending.length === 0) return;

    let needsRetry = false;
    for (const item of pending) {
      const tries = (_exactTries.get(item.label) ?? 0) + 1;
      _exactTries.set(item.label, tries);

      const exact = await readTooltipExact(item.trigger);
      if (!exact) {
        // Tooltip not ready/hydrated yet — retry quickly a few times.
        if (tries >= 6) _exactAttempted.add(item.label);
        else needsRetry = true;
        continue;
      }
      _exactAttempted.add(item.label);
      const raw = exact.replace(/[^\d]/g, "") || exact;
      if (raw === item.value) continue;
      _exactCache.set(item.label, raw);
      setStatValue(item.label, raw);
    }

    if (!needsRetry) return;
    await new Promise((r) => setTimeout(r, 150));
  }
}

function extractItems(statsBar: HTMLElement) {
  const items: { label: string; value: string }[] = [];
  for (const child of statsBar.children) {
    const el = child as HTMLElement;
    const children = Array.from(el.querySelectorAll("b, span, strong"));
    if (children.length < 2) continue;
    const label = children[0].textContent?.trim() ?? "";
    const value = children[children.length - 1].textContent?.trim() ?? "";
    if (!label || !value) continue;
    items.push({ label, value });
  }
  return items;
}

function applyBadgeLayout(container: HTMLElement) {
  const count =
    container.querySelectorAll<HTMLElement>("[data-ft-badge]").length;
  const seatBadge = container.querySelector<HTMLElement>("[data-ft-seat]");
  if (count >= 4) {
    container.style.justifyContent = "space-between";
    if (seatBadge) seatBadge.style.marginBottom = "";
  } else {
    container.style.justifyContent = "flex-end";
    if (seatBadge) seatBadge.style.marginBottom = "auto";
  }
}

function populateMainBadges(
  container: HTMLElement,
  items: { label: string; value: string }[],
) {
  container
    .querySelectorAll("[data-ft-badge]:not([data-ft-seat])")
    .forEach((b) => b.remove());

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const badge = document.createElement("div");
    badge.setAttribute("data-ft-badge", "");
    badge.className =
      "badge badge-lg h-auto flex w-full justify-between gap-4 px-5 py-1.5 text-lg";
    badge.style.backgroundColor = "var(--ft-card-bg)";
    badge.style.setProperty("color", "#ffffff", "important");
    badge.style.borderRadius = "0.75rem";

    badge.style.setProperty("border", "3px solid", "important");
    badge.style.setProperty(
      "border-color",
      "var(--user-color, hsl(var(--legacy-main)))",
      "important",
    );

    const label = document.createElement("span");
    label.className = "label text-lg font-medium";
    label.style.color = "#ffffff";
    if (item.label.includes("₳")) {
      label.dataset.ftLabel = item.label;
      label.setAttribute("aria-label", "Wallet");
      label.style.display = "inline-flex";
      label.style.alignItems = "center";
      label.style.gap = "6px";
      const iconWrap = document.createElement("span");
      iconWrap.style.display = "inline-flex";
      iconWrap.style.alignItems = "center";
      const doc = new DOMParser().parseFromString(
        WALLET_SVG,
        "image/svg+xml",
      );
      const svg = document.importNode(
        doc.documentElement,
        true,
      ) as unknown as SVGElement;
      svg.setAttribute("width", "20");
      svg.setAttribute("height", "20");
      svg.style.width = "1.15em";
      svg.style.height = "1.15em";
      svg.style.display = "block";
      iconWrap.appendChild(svg);
      label.appendChild(iconWrap);
      const rest = item.label.replace(/₳/g, "").trim();
      if (rest) label.appendChild(document.createTextNode(rest));
    } else {
      label.textContent = item.label;
    }

    const value = document.createElement("span");
    value.className = "value text-lg font-semibold font-mono";
    value.textContent = _exactCache.get(item.label) ?? item.value;

    if (item.label.includes("₳")) {
      badge.style.cursor = "pointer";
      badge.addEventListener("click", (e) => {
        e.stopPropagation();
        window.open("https://shop.intra.42.fr/", "_blank");
      });
    }

    badge.appendChild(label);
    badge.appendChild(value);
    container.appendChild(badge);
  }

  const seatBadge = container.querySelector<HTMLElement>("[data-ft-seat]");
  if (seatBadge) container.prepend(seatBadge);
  applyBadgeLayout(container);
}

async function injectSeatBadge(profileCard: HTMLElement) {
  const shadowHost = document.getElementById(SHADOW_HOST_ID);
  if (!shadowHost) return;
  const shadowRoot = shadowHost.shadowRoot;
  if (!shadowRoot) return;
  const wrapper = shadowRoot.getElementById(INFO_CARD_ID);
  if (!wrapper) return;

  const seatEl = profileCard.querySelector<HTMLElement>(
    ".absolute.px-2.py-1.border.rounded-full.border-neutral-600.bg-ft-gray.top-2.right-4",
  );
  const seatText = seatEl?.textContent?.trim() || null;
  if (!seatText || !seatEl) return;

  seatEl.style.setProperty("display", "none", "important");

  const existing = wrapper.querySelector<HTMLElement>("[data-ft-seat]");
  if (existing) {
    existing.querySelector(".value")!.textContent = seatText;
    return;
  }

  const isUnavailable = seatText.toLowerCase() === "unavailable";

  if (isUnavailable) {
    const badge = document.createElement("div");
    badge.setAttribute("data-ft-badge", "");
    badge.setAttribute("data-ft-seat", "");
    badge.setAttribute("data-ft-unavailable", "");
    badge.className =
      "badge badge-lg h-auto flex w-full justify-center px-5 py-1.5 text-lg";
    badge.style.backgroundColor = "var(--ft-card-bg)";
    badge.style.setProperty("color", "#ffffff", "important");
    badge.style.border = "3px solid transparent";
    badge.style.borderRadius = "0.75rem";
    badge.style.cursor = "default";
    badge.textContent = "unavailable";
    wrapper.prepend(badge);
    applyBadgeLayout(wrapper);
    return;
  }

  const badge = document.createElement("div");
  badge.setAttribute("data-ft-badge", "");
  badge.setAttribute("data-ft-seat", "");
  badge.className =
    "badge badge-lg h-auto flex items-center justify-between w-full px-5 py-1.5 text-lg whitespace-nowrap";
  badge.style.backgroundColor = "var(--ft-card-bg)";
  badge.style.setProperty("color", "#ffffff", "important");
  badge.style.border = "3px solid transparent";
  badge.style.borderRadius = "0.75rem";
  badge.style.fontWeight = "600";
  badge.style.cursor = "pointer";
  badge.setAttribute("data-tip", "View on cluster map");

  let clusters = CLUSTERS;
  if (clusters.length === 0) {
    const campus = await getConfig("CLUSTERS_CAMPUS");
    const data = await getClusterData(campus);
    clusters = data.clusters;
  }

  const cluster = clusters.find((c) =>
    seatText.toLowerCase().startsWith(c.name.toLowerCase()),
  );
  if (cluster) {
    badge.addEventListener("click", (e) => {
      e.stopPropagation();
      openClusterDialog({ seatId: seatText });
    });
  }

  const value = document.createElement("span");
  value.className = "value text-lg font-semibold font-mono";
  value.textContent = seatText;
  badge.appendChild(value);

  const linkIcon = document.createElement("span");
  linkIcon.className = "size-3.5 flex items-center justify-center fill-current";
  linkIcon.insertAdjacentHTML("beforeend", ARROW_SHARE_SVG);
  badge.appendChild(linkIcon);

  wrapper.prepend(badge);
  applyBadgeLayout(wrapper);
}

function injectGivePointsButton(statsBar: HTMLElement, container: HTMLElement) {
  const giveBtn = statsBar.querySelector<HTMLElement>(
    'button[aria-haspopup="dialog"]',
  );
  if (!giveBtn) return;

  const svg = giveBtn.querySelector("svg");
  if (!svg) return;

  const evBadges = container.querySelectorAll<HTMLElement>(
    "[data-ft-badge]:not([data-ft-seat])",
  );
  let evBadge: HTMLElement | null = null;
  for (const b of evBadges) {
    const labelEl = b.querySelector(".label");
    if (labelEl?.textContent?.trim() === "Ev.P") {
      evBadge = b;
      break;
    }
  }
  if (!evBadge || evBadge.querySelector("[data-ft-give-points]")) return;

  evBadge.style.cursor = "pointer";
  evBadge.style.justifyContent = "space-between";

  const wrapper = document.createElement("span");
  wrapper.setAttribute("data-ft-give-points", "");
  wrapper.style.cssText =
    "display:inline-flex;align-items:center;margin-left:auto;cursor:pointer;";
  wrapper.appendChild(svg.cloneNode(true));
  wrapper.addEventListener("click", (e) => {
    e.stopPropagation();
    giveBtn.click();
  });

  evBadge.appendChild(wrapper);
}

function pollForUpdatedStats(attempts = 0) {
  const shadowHost = document.getElementById(SHADOW_HOST_ID);
  if (!shadowHost?.shadowRoot) return;
  const wrapper = shadowHost.shadowRoot.getElementById(INFO_CARD_ID);
  if (!wrapper) return;
  const statsBar = document.querySelector<HTMLElement>(".border-t-neutral-600");
  if (!statsBar) return;
  const items = extractItems(statsBar);
  if (items.length >= 3 || (items.length >= 1 && attempts >= 8)) {
    populateMainBadges(wrapper, items);
    injectGivePointsButton(statsBar, wrapper);
    void enrichExactStats();
    return;
  }
  if (attempts < 30) {
    setTimeout(() => pollForUpdatedStats(attempts + 1), 100);
  }
}

function listenForCursusChange() {
  if (_cursusListenerInitialized) return;
  _cursusListenerInitialized = true;
  document.addEventListener("42_CURSUS_ID", (() => {
    pollForUpdatedStats();
  }) as EventListener);
}

export function seedBadgeHostColor(
  shadowHost: HTMLElement,
  profileCard: HTMLElement,
): void {
  const style = getComputedStyle(profileCard);
  // `applyThemeToProfileCard` writes these inline. Fall back to the inline
  // value so the helper also works before the card is attached/laid out,
  // where getComputedStyle does not resolve custom properties.
  const read = (name: string): string =>
    (
      style.getPropertyValue(name) || profileCard.style.getPropertyValue(name)
    ).trim();
  const userColor = read("--user-color");
  const translucent = read("--user-color-translucent");
  if (userColor) shadowHost.style.setProperty("--user-color", userColor);
  if (translucent)
    shadowHost.style.setProperty("--user-color-translucent", translucent);
}

function createInfoCard(
  items: { label: string; value: string }[],
  profileCard: HTMLElement,
) {
  const cardBg = getComputedStyle(profileCard).backgroundColor;
  const shadowHost = document.createElement("div");
  shadowHost.id = SHADOW_HOST_ID;
  if (cardBg && cardBg !== "transparent" && cardBg !== "rgba(0, 0, 0, 0)")
    shadowHost.style.setProperty("--ft-card-bg", cardBg);
  seedBadgeHostColor(shadowHost, profileCard);

  const shadowRoot = shadowHost.attachShadow({ mode: "open" });
  bindTooltips(shadowRoot, getIsLight);

  const seatStyles = `
    [data-ft-seat]:not([data-ft-unavailable]) {
      border-color: #10b981 !important;
      box-shadow: 0 0 10px rgba(16,185,129,0.25);
    }
    [data-ft-seat][data-ft-unavailable] {
      border-color: #ef4444 !important;
      box-shadow: 0 0 10px rgba(239,68,68,0.25);
    }
    [data-ft-seat] {
      transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    [data-ft-seat]:not([data-ft-unavailable]):hover {
      box-shadow: 0 0 22px 4px rgba(16,185,129,0.35);
      border-color: #34d399 !important;
    }
  `;

  const badgeResponsiveStyles = `
    @media (max-width: 1439px) {
      #${INFO_CARD_ID} {
        margin-left: 0 !important;
        margin-right: 0 !important;
        justify-content: center !important;
        align-items: center !important;
      }
    }
    @media (max-width: 1023px) {
      #${INFO_CARD_ID} {
        flex-direction: row !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
        align-items: center !important;
        align-content: center !important;
        gap: 0.5rem !important;
      }
      #${INFO_CARD_ID} [data-ft-badge] {
        width: auto !important;
        height: auto !important;
      }
    }
  `;

  adoptShadowCss(shadowRoot, `${seatStyles}\n${badgeResponsiveStyles}`);

  const wrapper = document.createElement("div");
  wrapper.id = INFO_CARD_ID;
  wrapper.setAttribute("data-theme", _badgeTheme);
  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.gap = "4px";
  wrapper.style.marginLeft = "-20px";
  wrapper.style.marginRight = "-20px";
  wrapper.style.height = "100%";
  wrapper.style.justifyContent = "flex-end";

  populateMainBadges(wrapper, items);
  shadowRoot.appendChild(wrapper);
  profileCard.insertAdjacentElement("afterend", shadowHost);
}

function startStatsPolling(profileCard: HTMLElement, attempts: number) {
  if (document.getElementById(SHADOW_HOST_ID)) return;
  const statsBar = profileCard.querySelector<HTMLElement>(
    ".border-t-neutral-600",
  );
  if (statsBar) {
    const items = extractItems(statsBar);
    if (items.length >= 3 || (items.length >= 1 && attempts >= 5)) {
      createInfoCard(items, profileCard);
      void injectSeatBadge(profileCard);
      const wrapper = document
        .getElementById(SHADOW_HOST_ID)
        ?.shadowRoot?.getElementById(INFO_CARD_ID);
      if (wrapper) injectGivePointsButton(statsBar, wrapper);
      void enrichExactStats();
      if (items.length < 3) pollForUpdatedStats();
      return;
    }
  }
  if (attempts < 20) {
    setTimeout(() => startStatsPolling(profileCard, attempts + 1), 50);
  }
}

function moveStatsBar(profileCard: HTMLElement | null) {
  if (!profileCard) return;
  if (document.getElementById(SHADOW_HOST_ID)) return;
  startStatsPolling(profileCard, 0);
}

function injectProfileCardStyles() {
  ensureDocumentStyle(
    "ft-profile-card-styles",
    `
    /* --- Main Card Container --- */
    .ft-profile-card {
      border: 1px solid var(--user-color-translucent, rgba(255, 255, 255, 0.1)) !important;
      border-radius: 1rem !important;
      transition: border-color 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
    }

    .ft-profile-card:hover {
      border-color: var(--user-color, rgba(255, 255, 255, 0.3)) !important;
      box-shadow: 0 0 20px var(--user-color-translucent, rgba(255,255,255,0.1));
    }

    /* --- Profile Picture --- */
    .ft-profile-card .bg-cover.rounded-full {
      border-color: var(--user-color, #00babc) !important;
    }

    /* --- User Name --- */
    .ft-profile-card h2.text-2xl {
      align-self: stretch !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-wrap: anywhere;
      padding-right: var(--ft-name-pad-right, 0) !important;
      text-align: var(--ft-name-text-align, left) !important;
      text-shadow: 0 1px 5px rgba(0,0,0,0.5);
    }

    /* Name + username badge: center the block in the space between the
       avatar and the end of the card. */
    .ft-profile-card div:has(> h2.text-2xl) {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      text-align: center !important;
      gap: 0.75rem !important;
      overflow: visible !important;
      min-width: 0 !important;
      max-width: 100% !important;
    }

    /* The badge's text must not push the name column wider than the card:
       shrink it and let long usernames/titles wrap instead of getting clipped. */
    .ft-profile-card div:has(> h2.text-2xl) > p.text-sm {
      min-width: 0 !important;
      max-width: 100% !important;
    }
    .ft-profile-card div:has(> h2.text-2xl) > p.text-sm [role="combobox"] {
      min-width: 0 !important;
      max-width: 100% !important;
    }
    .ft-profile-card
      div:has(> h2.text-2xl)
      > p.text-sm
      [role="combobox"]
      > span {
      min-width: 0 !important;
      white-space: normal !important;
      overflow: visible !important;
      text-overflow: clip !important;
      overflow-wrap: anywhere;
    }
    @media (min-width: 1024px) {
      .ft-profile-card div:has(> h2.text-2xl) {
        flex: 1 1 auto !important;
      }
    }

    /* Profile card: header + role badges sit centered with EQUAL space above
       and below the content, and the level/cursus bar stays at the bottom.
       The top gap comes from the header's margin-top:auto and the bottom gap
       from the level bar's margin-top:auto - flexbox splits the free space
       equally between them, so both gaps are always identical. Anchoring the
       bottom on the level bar (always present) keeps profiles without any role
       badges consistent with those that have some. */
    .ft-profile-card {
      display: flex !important;
      flex-direction: column !important;
    }
    .ft-profile-card div:has(> .px-8.flex.flex-row) {
      display: contents !important;
    }
    .ft-profile-card > div:has(> div > h2.text-2xl) {
      padding-top: 0 !important;
      margin-top: auto !important;
    }
    /* Collapse the empty badge row that stays inside the header column when a
       profile has no role badges, so it does not offset the centered content. */
    .ft-profile-card div:has(> h2.text-2xl) > div.py-2:empty {
      display: none !important;
    }
    .ft-profile-card .px-8.flex.flex-row {
      align-items: center !important;
      padding: 0.5rem 1rem !important;
      gap: 0.75rem !important;
      margin-top: auto !important;
      border: 0 !important;
      border-top: 2px solid var(--user-color, hsl(var(--legacy-main))) !important;
      border-radius: 0 !important;
    }
    /* With "hide leading zero", the level number's box carries a leading
       figure-space and a translateX, so its glyph ends up further from the left
       edge than the progress bar is from the right. Reduce the left padding to
       compensate (the number's own centering is untouched). */
    .ft-profile-card .px-8.flex.flex-row:has(h1.text-4xl[style*="transform"]) {
      padding-left: 0.5rem !important;
    }

    /* Role badges relocated above the level/cursus bar: they keep wrapping,
       but the box shows one line plus half of the next (as a scroll hint) and
       scrolls vertically, so it never pushes the level bar down. */
    .ft-profile-card [data-ft-badges-row] {
      padding-left: var(--ft-badges-indent, 1rem) !important;
      padding-right: 1rem !important;
      margin-bottom: 0.25rem !important;
      flex-wrap: wrap !important;
      align-content: flex-start !important;
      justify-content: center !important;
      max-height: 3.3rem !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
    }

    /* A single line needs no room for the scroll hint, and it should sit
       centered in the space between the avatar and the separator. The row's
       own auto margins do that, as long as the level bar stops claiming the
       free space above it. Also release the box so it hugs the line: the cap
       left the badges pinned to the top of a taller box. Multi-line rows keep
       the cap and the scroll hint. */
    .ft-profile-card [data-ft-badges-row][data-ft-badges-single] {
      max-height: none !important;
      height: auto !important;
      flex-grow: 0 !important;
      flex-basis: auto !important;
      overflow: visible !important;
      align-content: center !important;
      margin-top: auto !important;
      margin-bottom: auto !important;
    }
    .ft-profile-card
      [data-ft-badges-row][data-ft-badges-single]
      ~ .px-8.flex.flex-row {
      margin-top: 0 !important;
    }

    /* Level Number (e.g., "01") */
    .ft-profile-card h1.text-4xl {
      font-size: 2.5rem !important;
      line-height: 1 !important;
      height: auto !important;
      font-family: var(--font-sans) !important;
      color: var(--user-color, hsl(var(--legacy-main)));
    }

    /* Progress bar container - now the liquid container */
    .ft-profile-card div[role="progressbar"] {
      height: 12px !important;
      background-color: rgba(0,0,0,0.4) !important;
      border-radius: 10px !important;
      overflow: hidden !important;
      position: relative !important;
    }

    /* Progress bar fill - now the liquid fill */
    .ft-profile-card div[role="progressbar"] > div {
      background-color: var(--user-color, #00babc) !important;
      position: relative !important;
      transition: width 1s ease-in-out !important;
    }

    /* --- Cursus Dropdown & Percentage --- */
    .ft-profile-card .font-bold.justify-between {
      color: hsl(var(--muted-foreground));
    }

    .ft-profile-card .font-bold.justify-between > div:first-child {
      color: var(--user-color, hsl(var(--legacy-main)));
      font-weight: 700;
      font-size: 1.25rem !important;
    }

    .ft-profile-card .font-bold.justify-between > div:last-child {
      color: var(--user-color, hsl(var(--legacy-main)));
    }

    .ft-profile-card button[role="combobox"] {
      background-color: transparent !important;
      font-size: 0.8rem;
      padding: 2px 4px !important;
      border-radius: 4px;
      color: var(--user-color, hsl(var(--legacy-main)));
    }

    [role="option"]:hover,
    [role="option"]:focus,
    [role="option"][data-highlighted] {
      background-color: var(--user-color, hsl(var(--legacy-main))) !important;
      color: #fff !important;
    }
    .flex.flex-col.justify-center.gap-4 {
      flex-direction: row !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
      align-items: center !important;
    }
    .bg-ft-gray\\/50.border.border-ft-gray-border.w-full.h-full.justify-center.rounded-xl.flex.py-6.xl\\:py-0 {
      align-items: center !important;
    }
    .flex.flex-col.justify-center.gap-4 button {
      border: 2px solid var(--user-color, hsl(var(--legacy-main))) !important;
      border-radius: 0.5rem;
      padding: 0.125rem 0.75rem;
      color: #fff !important;
      flex-grow: 0 !important;
      width: auto !important;
    }
    .flex.flex-col.justify-center.gap-4 button a {
      color: #fff !important;
    }
    html.dark .flex.flex-col.justify-center.gap-4 button {
      color: hsl(var(--foreground)) !important;
    }
    html.dark .flex.flex-col.justify-center.gap-4 button a {
      color: hsl(var(--foreground)) !important;
    }
    .flex.flex-col.justify-center.gap-4 a {
      color: var(--user-color, hsl(var(--legacy-main))) !important;
    }

  `,
  );
}

function rgbToHex(color: string): string {
  return toHex(color);
}

function extractLevelColor(profileCard: HTMLElement | null): string | null {
  if (!profileCard) return null;
  const levelEl = profileCard.querySelector<HTMLElement>("h1.text-4xl");
  if (!levelEl) return null;
  return rgbToHex(getComputedStyle(levelEl).color);
}

export function findProfileCard(): HTMLElement | null {
  const loginElement =
    document.querySelector<HTMLElement>('p[class="text-sm"]');
  if (!loginElement) return null;
  const card = loginElement.closest(
    ".flex.flex-col.lg\\:flex-row",
  )?.parentElement;
  return (card as HTMLElement) || null;
}

const _levelPaddingObserved = new WeakSet<Element>();

export async function watchLevelPadding(profileCard: HTMLElement) {
  const levelEl = profileCard.querySelector<HTMLElement>("h1.text-4xl");
  if (!levelEl || _levelPaddingObserved.has(levelEl)) return;

  const enabled = await getConfig("PROFILE_LEVEL_NO_PADDING");
  if (_levelPaddingObserved.has(levelEl)) return;

  const FIGURE_SPACE = "\u2007";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const measure = (text: string): number => {
    if (!ctx) return 0;
    const cs = getComputedStyle(levelEl);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText(text).width;
  };
  const DIGIT_SCALE = 1.3;
  const centerDigit = () => {
    const shift = (-DIGIT_SCALE * measure("0")) / 2;
    levelEl.style.transform = `translateX(${shift}px) scale(${DIGIT_SCALE})`;
  };

  const strip = () => {
    const raw = levelEl.textContent ?? "";
    if (!enabled) {
      levelEl.style.transform = "";
      return;
    }
    const m = raw.match(/^\s*0(\d)\s*$/);
    if (m) {
      const next = FIGURE_SPACE + m[1];
      if (raw !== next) levelEl.textContent = next;
      centerDigit();
      return;
    }
    if (/^\u2007\d$/.test(raw)) {
      centerDigit();
      return;
    }
    levelEl.style.transform = "";
  };

  _levelPaddingObserved.add(levelEl);
  strip();
  new MutationObserver(strip).observe(levelEl, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}

export function applyThemeToProfileCard(theme: { profileColor?: string }) {
  const profileCard = findProfileCard();
  if (!profileCard || !theme?.profileColor) return;

  profileCard.style.setProperty("--user-color", theme.profileColor);
  profileCard.style.setProperty(
    "--user-color-translucent",
    `${theme.profileColor}33`,
  );

  const shadowHost = document.getElementById(SHADOW_HOST_ID);
  if (shadowHost) {
    shadowHost.style.setProperty("--user-color", theme.profileColor);
    shadowHost.style.setProperty(
      "--user-color-translucent",
      `${theme.profileColor}33`,
    );
  }
}

export async function initProfileCardStyling() {
  injectProfileCardStyles();

  let profileCard = findProfileCard();
  for (let i = 0; i < 10 && !profileCard; i++) {
    await new Promise((r) => requestAnimationFrame(r));
    profileCard = findProfileCard();
  }

  const effectiveTheme = document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
  const presetKey = await getConfig("PROFILE_THEME_PRESET");
  _badgeTheme =
    presetKey !== "dark" && presetKey !== "light"
      ? presetKey
      : effectiveTheme === "light"
        ? "light"
        : "dark";

  if (profileCard && !profileCard.classList.contains(PROFILE_CARD_CLASS)) {
    profileCard.classList.add(PROFILE_CARD_CLASS);
  }

  if (!profileCard) return;

  watchLevelPadding(profileCard);

  const pathParts = location.pathname.split("/").filter(Boolean);
  const isOtherUser = pathParts[0] === "users" && !!pathParts[1];

  let color: string | null = null;

  if (!isOtherUser) {
    const useCustomColor = await getConfig("PROFILE_USE_CUSTOM_COLOR");
    if (useCustomColor) {
      color = await getConfig("LOGTIME_CALENDAR_COLOR");
    }
  }

  if (!color) {
    color = extractLevelColor(profileCard);
  }

  if (color) {
    applyThemeToProfileCard({ profileColor: color });
  }

  const useModern = await getConfig("PROFILE_USE_MODERN_INFO_CARD");
  if (useModern) {
    moveStatsBar(profileCard);
    listenForCursusChange();
    // Keep the native bar in the DOM until the exact values are read (its
    // tooltip triggers aren't hoverable once hidden), then hide it.
    void enrichExactStats().finally(() => {
      profileCard
        .querySelector<HTMLElement>(".border-t-neutral-600")
        ?.style.setProperty("display", "none", "important");
    });
  } else {
    void enrichExactStats();
  }

  void initShortcutButtons();
  void initFriendBadge();
}
