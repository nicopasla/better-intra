/**
 * Profile-v3 dashboard Agenda card header (v2 beta): title as a badge pill and
 * action chips matching the Projects card. The native event list and dialog
 * are left untouched.
 */
import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { ensureDocumentStyle } from "../../../utils/style.ts";
import { isBetaV2Active } from "../../beta/features.ts";

const LINK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;

const STYLE_ID = "ft-agenda-header-style";

const CSS = `
.ft-agenda-outer {
  overflow: hidden !important;
}

.ft-agenda-card {
  height: 100%;
  min-height: 0;
}

.ft-agenda-header {
  flex: none !important;
  margin-bottom: 0 !important;
  padding-bottom: 8px;
  gap: 10px !important;
  align-items: center !important;
  justify-content: flex-start !important;
}

.ft-agenda-title {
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

.ft-agenda-actions {
  gap: 6px !important;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center !important;
  margin-left: auto !important;
}

.ft-agenda-actions > a {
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
  transition: background-color 120ms ease;
}

.ft-agenda-actions > a:hover {
  background-color: color-mix(in srgb, currentColor 12%, transparent) !important;
  opacity: 1 !important;
}

/* Native Agenda event rows: info presented as colored badges. */
.ft-agenda-scroll .clear-both.border.rounded {
  cursor: pointer;
  height: 5.7rem !important;
  min-height: 5.7rem !important;
  max-height: 5.7rem !important;
  box-sizing: border-box;
  border-radius: 10px !important;
  border-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 45%,
    transparent
  ) !important;
  background-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 5%,
    transparent
  );
  overflow: hidden;
  transition:
    transform 120ms ease,
    box-shadow 120ms ease,
    background-color 120ms ease,
    border-color 120ms ease;
}

.ft-agenda-scroll .clear-both.border.rounded:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
  border-color: var(--ft-agenda-color, #00babc) !important;
  background-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 10%,
    transparent
  );
}

.ft-agenda-copy-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 3;
  width: 26px;
  height: 26px;
  padding: 0;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid
    color-mix(in srgb, var(--ft-agenda-color, #00babc) 45%, transparent);
  background-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 12%,
    transparent
  );
  color: var(--ft-agenda-color, #00babc);
  cursor: pointer;
  opacity: 0.85;
  transition:
    background-color 120ms ease,
    opacity 120ms ease;
}

.ft-agenda-copy-btn:hover {
  background-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 24%,
    transparent
  );
  opacity: 1;
}

.ft-agenda-copy-btn svg {
  width: 14px;
  height: 14px;
  display: block;
  stroke: currentColor;
  fill: none;
}

.ft-agenda-scroll .clear-both.border.rounded .absolute.top-0.left-0 {
  display: none !important;
}

.ft-agenda-scroll .clear-both.border.rounded > div.absolute {
  top: auto !important;
  bottom: 5px !important;
  right: 6px !important;
  padding: 2px 8px !important;
  border-radius: 9999px !important;
  background-color: var(--ft-agenda-color, #00babc);
  color: #fff !important;
  font-size: 0.625rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em;
  line-height: 1.4 !important;
}

.ft-agenda-scroll .clear-both.border.rounded > div.absolute:empty {
  display: none;
}

.ft-agenda-scroll .clear-both.border.rounded > .w-20 {
  width: 4rem !important;
  margin: 4px;
  padding: 8px 0 !important;
  border-radius: 10px;
  background-color: var(--ft-agenda-color, #00babc) !important;
  color: #fff !important;
  font-weight: 600 !important;
}

.ft-agenda-scroll .clear-both.border.rounded > .w-20 > .text-sm,
.ft-agenda-scroll .clear-both.border.rounded > .w-20 > :not(.text-lg) {
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1.1;
  opacity: 0.85;
}

.ft-agenda-scroll .clear-both.border.rounded > .w-20 > .text-lg {
  font-size: 1.15rem;
  line-height: 1.15;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink {
  padding: 8px 36px 8px 6px !important;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
  justify-content: center;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > div:first-child > b {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px !important;
  margin-right: 6px;
  border-radius: 9999px;
  background-color: var(--ft-agenda-color, #00babc);
  color: #fff !important;
  font-size: 0.75rem !important;
  font-weight: 700;
  line-height: 1.5;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > div:first-child > .text-sm {
  font-size: 0.75rem !important;
  font-weight: 600;
  opacity: 0.85;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > .flex.flex-row.gap-4 {
  gap: 6px !important;
  margin-top: 6px;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > .flex.flex-row.gap-4 > div {
  display: inline-flex;
  align-items: center;
  gap: 4px !important;
  padding: 2px 8px;
  border-radius: 9999px;
  border: 1px solid
    color-mix(in srgb, var(--ft-agenda-color, #00babc) 35%, transparent);
  background-color: color-mix(
    in srgb,
    var(--ft-agenda-color, #00babc) 10%,
    transparent
  );
  color: var(--ft-agenda-color, #00babc);
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1.4;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > .flex.flex-row.gap-4 > div > p {
  margin: 0 !important;
  font-size: 0.6875rem !important;
  line-height: 1.4 !important;
}

.ft-agenda-scroll .clear-both.border.rounded > .flex-shrink > .flex.flex-row.gap-4 > div svg {
  width: 13px !important;
  height: 13px !important;
}
.ft-agenda-card > .h-full,
.ft-agenda-scroll {
  height: auto !important;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 10px;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
}

/* Profile-v3 Radix event dialog: same card layout as the events page. */
.ft-agenda-event-dialog {
  width: min(680px, calc(100vw - 32px)) !important;
  max-width: 680px !important;
  max-height: 84vh !important;
  padding: 0 !important;
  overflow: visible !important;
  border-radius: 16px !important;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent) !important;
  background: hsl(var(--card, 220 20% 10%)) !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35) !important;
}

.ft-agenda-event-dialog .ft-ev-head {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 6px !important;
  margin: 0 !important;
  padding: 18px 20px 14px !important;
  border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent) !important;
  background: color-mix(in srgb, var(--ft-ev-color, #00babc) 12%, transparent) !important;
}

.ft-agenda-event-dialog .ft-ev-head > p:first-child {
  display: inline-flex;
  align-items: center;
  align-self: center;
  margin: 0 !important;
  padding: 2px 10px !important;
  border: 1px solid
    color-mix(in srgb, var(--ft-ev-color, #00babc) 55%, transparent) !important;
  border-radius: 9999px !important;
  background: color-mix(
    in srgb,
    var(--ft-ev-color, #00babc) 18%,
    transparent
  ) !important;
  color: var(--ft-ev-color, #00babc) !important;
  font-size: 0.68rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  line-height: 1.6 !important;
  text-transform: uppercase !important;
}

.ft-agenda-event-dialog .ft-ev-head > h4 {
  margin: 0 !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  font-size: 1.2rem !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  text-transform: none !important;
  overflow-wrap: anywhere;
}

.ft-agenda-event-dialog .ft-ev-head > p:last-child {
  margin: 0 !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  font-size: 0.82rem !important;
  font-weight: 500 !important;
  line-height: 1.4 !important;
  opacity: 0.65 !important;
}

.ft-agenda-event-dialog .ft-ev-meta {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  height: auto !important;
  margin: 0 !important;
  padding: 10px 20px !important;
  background: transparent !important;
  color: inherit !important;
}

.ft-agenda-event-dialog .ft-ev-meta > div {
  display: inline-flex !important;
  align-items: center !important;
  gap: 7px !important;
  margin: 0 !important;
  padding: 5px 12px !important;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent) !important;
  border-radius: 9999px !important;
  background: transparent !important;
  color: inherit !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  opacity: 1 !important;
}

.ft-agenda-event-dialog .ft-ev-meta > div > p {
  margin: 0 !important;
  font-size: inherit !important;
  line-height: inherit !important;
}

.ft-agenda-event-dialog .ft-ev-meta > div svg {
  color: var(--ft-ev-color, #00babc) !important;
  width: 16px !important;
  height: 16px !important;
  flex-shrink: 0;
}

.ft-agenda-event-dialog .ft-ev-alert,
.ft-agenda-event-dialog .bg-orange-400 {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  height: auto !important;
  margin: 0 20px 12px !important;
  padding: 8px 12px !important;
  border: 1px solid color-mix(in srgb, #f59e0b 45%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, #f59e0b 12%, transparent) !important;
  color: #f59e0b !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
}

.ft-agenda-event-dialog .ft-ev-body {
  max-height: min(46vh, 24rem) !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  padding: 16px 20px !important;
  scrollbar-width: thin;
  scrollbar-gutter: stable;
  scrollbar-color: color-mix(
      in srgb,
      var(--ft-ev-color, #00babc) 60%,
      transparent
    )
    transparent;
}

.ft-agenda-event-dialog .ft-ev-body .prose {
  max-width: none !important;
  color: inherit !important;
  font-size: 0.92rem !important;
  line-height: 1.65 !important;
}

.ft-agenda-event-dialog .ft-ev-body .prose p {
  margin: 0 0 10px !important;
  color: inherit !important;
}

.ft-agenda-event-dialog .ft-ev-body .prose a {
  color: var(--ft-ev-color, #00babc) !important;
  text-decoration: underline !important;
  text-underline-offset: 2px;
}

.ft-agenda-event-dialog .ft-ev-hr {
  display: none !important;
}

.ft-agenda-event-dialog .ft-ev-foot {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 12px 20px 16px !important;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent) !important;
  background: transparent !important;
  color: inherit !important;
}

.ft-agenda-event-dialog .ft-ev-foot > button,
.ft-agenda-event-dialog .ft-ev-foot > a {
  margin: 0 !important;
  height: auto !important;
  padding: 7px 16px !important;
  border-radius: 10px !important;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent) !important;
  background: transparent !important;
  color: inherit !important;
  font-size: 0.85rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  text-transform: none !important;
  box-shadow: none !important;
}

.ft-agenda-event-dialog .ft-ev-foot > button:hover,
.ft-agenda-event-dialog .ft-ev-foot > a:hover {
  background: color-mix(in srgb, currentColor 10%, transparent) !important;
  color: inherit !important;
}

.ft-agenda-event-dialog .ft-ev-foot > button.bg-legacy-main {
  border-color: transparent !important;
  background: var(--ft-ev-color, #00babc) !important;
  color: #fff !important;
}

.ft-agenda-event-dialog .ft-ev-foot > button.bg-legacy-main:hover {
  filter: brightness(1.08);
  background: var(--ft-ev-color, #00babc) !important;
  color: #fff !important;
}
`;

function tagEventDialog(): void {
  document.querySelectorAll<HTMLElement>('[role="dialog"]').forEach((dialog) => {
    if (!dialog.querySelector(".prose")) return;
    dialog.classList.add("ft-agenda-event-dialog");

    const h4 = dialog.querySelector<HTMLElement>("h4");
    const header = h4?.parentElement;
    if (header) {
      header.classList.add("ft-ev-head");
      const color = header.style.backgroundColor;
      if (color) dialog.style.setProperty("--ft-ev-color", color);
    }

    const meta = Array.from(
      dialog.querySelectorAll<HTMLElement>("div.flex-wrap"),
    ).find((el) => el.querySelector("svg"));
    meta?.classList.add("ft-ev-meta");

    const alert = Array.from(dialog.querySelectorAll<HTMLElement>("span")).find(
      (el) => (el.textContent ?? "").includes("Subscriptions can no longer"),
    )?.parentElement;
    alert?.classList.add("ft-ev-alert");

    const prose = dialog.querySelector<HTMLElement>(".prose");
    prose?.parentElement?.classList.add("ft-ev-body");

    const closeBtn = Array.from(dialog.querySelectorAll("button")).find(
      (b) => (b.textContent ?? "").trim() === "Close",
    );
    const footer = closeBtn?.parentElement;
    footer?.classList.add("ft-ev-foot");

    if (footer && closeBtn && !footer.querySelector(".ft-ev-marks-link")) {
      const id = Array.from(dialog.querySelectorAll<HTMLAnchorElement>("a[href]"))
        .map((a) => a.getAttribute("href") ?? "")
        .map((href) => href.match(/\/events\/(\d+)/)?.[1] ?? null)
        .find((value): value is string => !!value);
      if (id) {
        const marksLink = document.createElement("a");
        marksLink.className = "ft-ev-marks-link";
        marksLink.href = `https://profile.intra.42.fr/events/${id}/feedbacks`;
        marksLink.target = "_blank";
        marksLink.rel = "noopener noreferrer";
        marksLink.textContent = "Marks";
        closeBtn.insertAdjacentElement("afterend", marksLink);
      }
    }

    dialog.querySelectorAll("hr").forEach((hr) => hr.classList.add("ft-ev-hr"));
  });
}

function tagAgendaHeader(): void {
  const headers = Array.from(
    document.querySelectorAll<HTMLElement>(
      ".font-bold.text-black.uppercase.text-sm",
    ),
  );
  const title = headers.find(
    (el) => el.textContent?.trim().toUpperCase() === "AGENDA",
  );
  if (!title) return;
  title.classList.add("ft-agenda-title");

  const header = title.parentElement;
  if (!header) return;
  header.classList.add("ft-agenda-header");

  const inner = header.closest<HTMLElement>(
    ".flex.flex-col.w-full.h-full",
  );
  if (inner) {
    inner.classList.add("ft-agenda-card");
    const outer =
      inner.closest<HTMLElement>(".bg-white.md\\:h-96") ??
      inner.parentElement;
    outer?.classList.add("ft-agenda-outer");
    const scroll = inner.children[1];
    if (scroll instanceof HTMLElement) {
      scroll.classList.add("ft-agenda-scroll");
      scroll
        .querySelectorAll<HTMLElement>(
          ".clear-both.border.rounded",
        )
        .forEach((card) => {
          const color = card.style.borderColor;
          if (color) card.style.setProperty("--ft-agenda-color", color);
          const date = card.querySelector<HTMLElement>(":scope > .w-20");
          if (date) {
            date.style.setProperty(
              "color",
              "#fff",
              "important",
            );
          }
          const overlay = card.querySelector<HTMLElement>(
            ".absolute.top-0.left-0.w-full.h-full",
          );
          const overlayButtons = overlay
            ? Array.from(
                overlay.querySelectorAll<HTMLButtonElement>("button"),
              )
            : [];
          if (overlay) {
            overlay.classList.add("ft-agenda-overlay");
            overlay.style.setProperty("display", "none", "important");
            overlay.style.setProperty("opacity", "0", "important");
            overlay.style.setProperty("pointer-events", "none", "important");
            overlayButtons.forEach((b) =>
              b.style.setProperty("display", "none", "important"),
            );
          }
          const seeMore =
            overlayButtons.find((b) =>
              (b.textContent ?? "").toLowerCase().includes("see more"),
            ) ?? null;
          const nativeLinkBtn =
            overlayButtons.find((b) => b !== seeMore) ?? null;
          if (!card.querySelector(".ft-agenda-copy-btn")) {
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "ft-agenda-copy-btn";
            copyBtn.setAttribute("aria-label", "Copy event link");
            copyBtn.dataset.tip = "Copy event link";
            render(html`${unsafeHTML(LINK_SVG)}`, copyBtn);
            copyBtn.addEventListener("click", (event) => {
              event.preventDefault();
              event.stopPropagation();
              nativeLinkBtn?.click();
            });
            card.appendChild(copyBtn);
          }
          if (seeMore && card.dataset.ftAgendaClick !== "true") {
            card.dataset.ftAgendaClick = "true";
            card.addEventListener("click", (event) => {
              if (
                event.target instanceof Element &&
                event.target.closest("a,button")
              ) {
                return;
              }
              seeMore.click();
            });
          }
        });
    }
  }

  const actions = header.children[1];
  if (!(actions instanceof HTMLElement)) return;
  actions.classList.add("ft-agenda-actions");
  actions.style.setProperty("display", "flex", "important");
  actions.style.setProperty("flex-direction", "row", "important");
  actions.style.setProperty("align-items", "center", "important");
  actions.style.setProperty("gap", "6px", "important");
  actions.style.setProperty("margin-left", "auto", "important");
  actions.style.setProperty("justify-content", "flex-end", "important");

  const allEvents = Array.from(
    actions.querySelectorAll<HTMLAnchorElement>("a[href]"),
  ).find((a) => {
    try {
      return new URL(a.href).pathname.replace(/\/$/, "") === "/events";
    } catch {
      return false;
    }
  });
  if (allEvents && allEvents.textContent?.trim() !== "All events") {
    allEvents.textContent = "All events";
  }
}

let betaChecked: boolean | null = null;
let observing = false;
let tagging = false;

export async function initAgendaHeader(): Promise<void> {
  const existingStyle = document.getElementById(STYLE_ID);
  if (existingStyle) existingStyle.textContent = CSS;
  else ensureDocumentStyle(STYLE_ID, CSS);

  if (!observing && document.body) {
    observing = true;
    new MutationObserver(() => {
      if (betaChecked !== true || tagging) return;
      tagging = true;
      try {
        tagAgendaHeader();
        tagEventDialog();
      } finally {
        tagging = false;
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (betaChecked === null) betaChecked = await isBetaV2Active();
  if (!betaChecked) return;
  if (!tagging) {
    tagging = true;
    try {
      tagAgendaHeader();
      tagEventDialog();
    } finally {
      tagging = false;
    }
  }
}
