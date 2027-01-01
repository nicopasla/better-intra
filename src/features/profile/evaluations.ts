import { getConfig } from "../../config.ts";
import { waitFor } from "../../utils/wait-for.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";
import { isBetaV2Active } from "../beta/features.ts";

const CARD_TITLE = "PENDING EVALUATIONS";
const STYLE_ID = "ft-pending-evals-style";

let betaV2Active = false;

/** Matches any feedback countdown ("2 days left to feedback",
 * "about 4 hours left to feedback", …). */
function hasFeedbackTimeLeft(text: string): boolean {
  return /\bleft to feedback\b/i.test(text);
}

function injectPendingEvalStyles(): void {
  const CSS = `
    .ft-pe-outer { overflow: hidden !important; }
    .ft-pe-card {
      height: 100%;
      min-height: 0;
      gap: 8px;
      padding: 0;
      border: 0;
      background: transparent;
      overflow: hidden;
    }
    .ft-pe-header {
      flex: none !important;
      margin-bottom: 0 !important;
      padding-bottom: 8px;
      gap: 10px !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }
    .ft-pe-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 2.25rem;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid hsl(var(--primary, 199 89% 48%));
      background-color: color-mix(in oklab, hsl(var(--primary, 199 89% 48%)) 8%, transparent);
      color: inherit !important;
      font-size: 0.8125rem !important;
      font-weight: 700 !important;
      letter-spacing: 0.04em;
    }
    .ft-pe-actions {
      gap: 6px !important;
      flex-wrap: wrap;
      align-items: center !important;
      justify-content: flex-end;
      margin-left: auto !important;
    }
    .ft-pe-actions > * {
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
      white-space: nowrap;
      cursor: pointer;
    }
    .ft-pe-actions > *:hover {
      background-color: color-mix(in srgb, currentColor 12%, transparent) !important;
    }
    .ft-pe-actions > div {
      display: none !important;
    }
    .ft-pe-card > .h-full,
    .ft-pe-scroll {
      height: auto !important;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 14px;
      scrollbar-gutter: stable;
      scrollbar-width: thin;
    }
    .ft-pe-scroll .ft-ev-fdb,
    .ft-pe-scroll .ft-ev-top,
    .ft-pe-scroll .ft-ev-bot,
    .ft-pe-scroll .ft-ev-oth {
      flex: 0 0 auto !important;
      min-height: 0;
      border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent) !important;
      padding: 8px 0 !important;
      margin-top: 0 !important;
      gap: 4px !important;
    }
    .ft-pe-scroll .ft-ev-fdb { border-top: 0 !important; padding-top: 0 !important; }
    .ft-pe-scroll .ft-ev-label {
      margin: 0 0 4px 2px !important;
      font-size: 0.6875rem !important;
      font-weight: 700 !important;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
      font-family: var(--font-sans) !important;
    }
    .ft-pe-row {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      padding: 8px 10px !important;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
      background-color: color-mix(in srgb, currentColor 2%, transparent);
      transition: background-color 120ms ease;
    }
    .ft-pe-row:hover {
      background-color: color-mix(in srgb, currentColor 7%, transparent);
    }
    .ft-pe-row-info {
      font-size: 0.75rem !important;
      font-weight: 600;
      line-height: 1.3;
      color: hsl(var(--muted-foreground, 220 10% 60%));
      flex-shrink: 0;
    }
    .ft-pe-row-info.ft-pe-warn {
      padding: 2px 8px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, #f59e0b 50%, transparent);
      background-color: color-mix(in srgb, #f59e0b 12%, transparent);
      color: #f59e0b !important;
    }
    .ft-pe-row-action {
      display: flex;
      min-width: 0;
      justify-content: flex-end;
    }
    .ft-pe-row-action > button,
    .ft-pe-row-action > a {
      max-width: 100%;
      padding: 4px 10px !important;
      border-radius: 10px !important;
      border: 1px solid color-mix(in srgb, hsl(var(--primary, 199 89% 48%)) 45%, transparent) !important;
      background-color: color-mix(in srgb, hsl(var(--primary, 199 89% 48%)) 10%, transparent) !important;
      color: hsl(var(--primary, 199 89% 48%)) !important;
      font-size: 0.75rem !important;
      font-weight: 600 !important;
      line-height: 1.3 !important;
      text-align: left;
      white-space: normal;
      cursor: pointer;
    }
    .ft-pe-row-action > button:hover,
    .ft-pe-row-action > a:hover {
      background-color: color-mix(in srgb, hsl(var(--primary, 199 89% 48%)) 18%, transparent) !important;
    }
  `;
  const existing = document.getElementById(STYLE_ID);
  if (existing) existing.textContent = CSS;
  else ensureDocumentStyle(STYLE_ID, CSS);
}

function tagPendingEvaluations(nativeCard: HTMLElement): void {
  if (!betaV2Active) return;
  injectPendingEvalStyles();
  const inner = nativeCard.querySelector<HTMLElement>(
    ".flex.flex-col.w-full.h-full",
  );
  const cardRoot = inner ?? nativeCard;
  if (!inner) return;
  nativeCard.classList.add("ft-pe-outer");
  inner.classList.add("ft-pe-card");
  const header = inner.firstElementChild;
  if (header instanceof HTMLElement) {
    header.classList.add("ft-pe-header");
    const title = header.firstElementChild;
    if (title instanceof HTMLElement) title.classList.add("ft-pe-title");
    const actions = header.children[1];
    if (actions instanceof HTMLElement) actions.classList.add("ft-pe-actions");
  }
  const scroll = inner.children[1];
  if (!(scroll instanceof HTMLElement)) return;
  scroll.classList.add("ft-pe-scroll");
  scroll
    .querySelectorAll<HTMLElement>(
      ".flex.justify-between.w-full.items-center, .flex.flex-row.justify-between",
    )
    .forEach((row) => {
      row.classList.add("ft-pe-row");
      const info = row.children[0];
      const action = row.children[1];
      if (info instanceof HTMLElement) {
        info.classList.add("ft-pe-row-info");
        if (hasFeedbackTimeLeft(info.textContent ?? "")) {
          info.classList.add("ft-pe-warn");
        }
      }
      if (action instanceof HTMLElement) {
        action.classList.add("ft-pe-row-action");
      }
    });
  void cardRoot;
}

function findNativeCard(): HTMLElement | null {
  const grid =
    document.querySelector(".dash-main") ||
    document.querySelector(".bg-white.md\\:h-96")?.parentElement ||
    document.body;
  const cards = grid.querySelectorAll(".bg-white");
  for (const card of cards) {
    if (card.textContent?.toUpperCase().includes(CARD_TITLE)) {
      return card as HTMLElement;
    }
  }
  return null;
}

let sorted = false;

function sortRows(nativeCard: HTMLElement) {
  const oldWraps = nativeCard.querySelectorAll(
    ".ft-ev-top, .ft-ev-bot, .ft-ev-oth, .ft-ev-fdb",
  );
  for (const wrap of oldWraps) {
    const p = wrap.parentElement!;
    while (wrap.firstChild) {
      p.insertBefore(wrap.firstChild, wrap);
    }
    wrap.remove();
  }
  nativeCard.querySelectorAll(".ft-ev-label").forEach((e) => e.remove());

  const rows = Array.from(
    nativeCard.querySelectorAll<HTMLElement>(
      ".flex.justify-between.w-full.items-center, .flex.flex-row.justify-between",
    ),
  );
  if (rows.length === 0) return;

  const parent = rows[0].parentElement!;
  parent.style.cssText = "display:flex;flex-direction:column;height:100%";

  const feedbackRows: HTMLElement[] = [];
  const evaluatorRows: HTMLElement[] = [];
  const evaluatedRows: HTMLElement[] = [];
  const otherRows: HTMLElement[] = [];
  for (const row of rows) {
    row.style.fontSize = "0.9375rem";
    const text = row.textContent || "";
    if (hasFeedbackTimeLeft(text)) feedbackRows.push(row);
    else if (
      text.includes("You will evaluate") ||
      text.includes("You are ready to evaluate")
    )
      evaluatorRows.push(row);
    else if (text.includes("You will be evaluated by")) evaluatedRows.push(row);
    else otherRows.push(row);
  }

  if (feedbackRows.length > 0) {
    const fdbWrap = document.createElement("div");
    fdbWrap.className = "ft-ev-fdb";
    fdbWrap.style.cssText =
      "flex:1;display:flex;flex-direction:column;padding:0";
    parent.insertBefore(fdbWrap, parent.firstChild);

    const fdbLabel = document.createElement("div");
    fdbLabel.className = "ft-ev-label";
    fdbLabel.style.cssText =
      "font-weight:600;font-size:1rem;color:hsl(var(--foreground));margin:0 0 4px 4px;flex-shrink:0;font-family:var(--font-sans)";
    fdbLabel.textContent = `To Feedback (${feedbackRows.length})`;
    fdbWrap.insertBefore(fdbLabel, fdbWrap.firstChild);

    for (const row of feedbackRows) fdbWrap.appendChild(row);
  }

  const topWrap = document.createElement("div");
  topWrap.className = "ft-ev-top";
  topWrap.style.cssText =
    feedbackRows.length > 0
      ? "flex:1;display:flex;flex-direction:column;border-top:1px solid hsl(var(--border));padding:8px 0;margin-top:-1px"
      : "flex:1;display:flex;flex-direction:column;padding:0";
  parent.appendChild(topWrap);

  const botWrap = document.createElement("div");
  botWrap.className = "ft-ev-bot";
  botWrap.style.cssText =
    "flex:1;display:flex;flex-direction:column;border-top:1px solid hsl(var(--border));padding:8px 0;margin-top:-1px";
  parent.appendChild(botWrap);

  for (const row of evaluatorRows) topWrap.appendChild(row);
  for (const row of evaluatedRows) botWrap.appendChild(row);

  const evLabel = document.createElement("div");
  evLabel.className = "ft-ev-label";
  evLabel.style.cssText =
    "font-weight:600;font-size:1rem;color:hsl(var(--foreground));margin:0 0 4px 4px;flex-shrink:0;font-family:var(--font-sans)";
  evLabel.textContent = `Evaluator (${evaluatorRows.length})`;
  topWrap.insertBefore(evLabel, topWrap.firstChild);

  const edLabel = document.createElement("div");
  edLabel.className = "ft-ev-label";
  edLabel.style.cssText =
    "font-weight:600;font-size:1rem;color:hsl(var(--foreground));margin:4px 0 4px 4px;flex-shrink:0;font-family:var(--font-sans)";
  edLabel.textContent = `Evaluated (${evaluatedRows.length})`;
  botWrap.insertBefore(edLabel, botWrap.firstChild);

  if (betaV2Active && otherRows.length > 0) {
    const othWrap = document.createElement("div");
    othWrap.className = "ft-ev-oth";
    othWrap.style.cssText =
      "flex:1;display:flex;flex-direction:column;border-top:1px solid hsl(var(--border));padding:8px 0;margin-top:-1px";
    parent.appendChild(othWrap);
    const othLabel = document.createElement("div");
    othLabel.className = "ft-ev-label";
    othLabel.style.cssText =
      "font-weight:600;font-size:1rem;color:hsl(var(--foreground));margin:4px 0 4px 4px;flex-shrink:0;font-family:var(--font-sans)";
    othLabel.textContent = `Other (${otherRows.length})`;
    othWrap.insertBefore(othLabel, othWrap.firstChild);
    for (const row of otherRows) othWrap.appendChild(row);
  }

  sorted = true;

  nativeCard.querySelectorAll(".lucide-clock5").forEach((svg) => {
    const btn = svg.closest("button");
    if (btn) btn.style.fontSize = "0.80rem";
  });

  const hideBtn = findHideBtn(nativeCard);
  if (hideBtn) hideBtn.textContent = "Show";
  tagPendingEvaluations(nativeCard);
}

function unsortRows(nativeCard: HTMLElement) {
  const fdbWrap = nativeCard.querySelector(".ft-ev-fdb");
  const topWrap = nativeCard.querySelector(".ft-ev-top");
  const botWrap = nativeCard.querySelector(".ft-ev-bot");
  const othWrap = nativeCard.querySelector(".ft-ev-oth");
  if (!fdbWrap && !topWrap && !botWrap && !othWrap) return;

  const contentParent = (fdbWrap || topWrap || botWrap)!.parentElement!;

  if (fdbWrap) {
    while (fdbWrap.firstChild) {
      contentParent.insertBefore(fdbWrap.firstChild, fdbWrap);
    }
    fdbWrap.remove();
  }
  if (topWrap) {
    while (topWrap.firstChild) {
      contentParent.insertBefore(topWrap.firstChild, topWrap);
    }
    topWrap.remove();
  }
  if (botWrap) {
    while (botWrap.firstChild) {
      contentParent.appendChild(botWrap.firstChild);
    }
    botWrap.remove();
  }
  if (othWrap) {
    while (othWrap.firstChild) {
      contentParent.appendChild(othWrap.firstChild);
    }
    othWrap.remove();
  }

  contentParent.querySelectorAll(".ft-ev-label").forEach((l) => l.remove());

  const rows = contentParent.querySelectorAll<HTMLElement>(
    ".flex.justify-between.w-full.items-center, .flex.flex-row.justify-between",
  );
  for (const row of rows) {
    row.style.fontSize = "";
  }

  contentParent.style.cssText = "";

  sorted = false;

  const hideBtn = findHideBtn(nativeCard);
  if (hideBtn) hideBtn.textContent = "Hide";
  tagPendingEvaluations(nativeCard);
}

function findHideBtn(nativeCard: HTMLElement): HTMLElement | null {
  const btns = nativeCard.querySelectorAll<HTMLElement>("[class*='uppercase']");
  for (const btn of btns) {
    const t = btn.textContent?.trim().toLowerCase() || "";
    if (t === "hide" || t === "show") return btn;
  }
  return null;
}

function toggleSort(nativeCard: HTMLElement) {
  if (sorted) {
    unsortRows(nativeCard);
    chrome.storage.local.set({ PROFILE_SHOW_EVALUATIONS: false });
  } else {
    sortRows(nativeCard);
    chrome.storage.local.set({ PROFILE_SHOW_EVALUATIONS: true });
  }
}

function hookToggleButton(nativeCard: HTMLElement) {
  nativeCard.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const t = target.textContent?.trim().toLowerCase() || "";
    if (t === "hide" || t === "show") {
      e.preventDefault();
      e.stopPropagation();
      toggleSort(nativeCard);
    }
  });
}

let evInitialized = false;

export async function initEvaluations() {
  if (evInitialized) return;
  evInitialized = true;

  if (
    !IS_PROFILE_V3 ||
    !(location.pathname === "/" || location.pathname.startsWith("/users"))
  )
    return;

  betaV2Active = await isBetaV2Active();
  if (betaV2Active) injectPendingEvalStyles();
  const show = await getConfig("PROFILE_SHOW_EVALUATIONS");

  const ready = () => {
    const native = findNativeCard();
    if (!native) return false;
    // The card is ready as soon as its shell has rendered, even with no
    // pending evaluations (empty body) — otherwise the redesign never applies.
    return native.querySelector(".flex.flex-col.w-full.h-full") !== null;
  };

  await waitFor(ready).then((ok) => {
    if (!ok) return;
    const native = findNativeCard();
    if (!native) return;
    if (betaV2Active) {
      // Beta: always show the categorized list, no Show/Hide toggle.
      sortRows(native);
      findHideBtn(native)?.remove();
    } else if (show) {
      sortRows(native);
    } else {
      const btn = findHideBtn(native);
      if (btn) btn.textContent = "Hide";
    }
    hookToggleButton(native);
    tagPendingEvaluations(native);
    if (betaV2Active) {
      let scheduled = false;
      new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          const card = findNativeCard();
          if (!card) return;
          const hasRows =
            card.querySelector(
              ".flex.justify-between.w-full.items-center, .flex.flex-row.justify-between",
            ) !== null;
          if (hasRows && !card.querySelector(".ft-ev-top")) {
            sortRows(card);
          } else {
            tagPendingEvaluations(card);
          }
        });
      }).observe(native.parentElement ?? native, {
        childList: true,
        subtree: true,
      });
    }
  });
}
