import { html, render } from "lit-html";
import { adoptSharedStyles } from "../../utils/shadow-styles.ts";
import { waitFor } from "../../utils/wait-for.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import { isBetaV2Active } from "../beta/features.ts";

const SHADOW_ID = "project-badges-shadow";

let projectBadgesInitialized = false;
let betaV2Active = false;
let badgesObserver: MutationObserver | null = null;
let badgesDebounce: number | null = null;

function isExam(name: string): boolean {
  return /exam/i.test(name);
}

function insertBadges(
  card: HTMLElement,
  items: { name: string; href: string }[],
): void {
  if (items.length === 0) return;

  const inner = card.querySelector<HTMLElement>(".flex.flex-col.w-full.h-full");
  if (!inner) return;

  const hFull = inner.querySelector<HTMLElement>(".h-full");
  if (!hFull) return;

  const nativeUl = hFull.querySelector("ul");
  if (nativeUl) nativeUl.style.display = "none";

  const host = document.createElement("div");
  host.id = SHADOW_ID;

  const shadow = host.attachShadow({ mode: "open" });

  const isDark = document.documentElement.classList.contains("dark");
  const theme = isDark ? "dark" : "light";

  adoptSharedStyles(shadow);

  const wrapper = document.createElement("div");
  wrapper.setAttribute("data-theme", theme);
  wrapper.style.cssText = betaV2Active
    ? "display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 2px 8px;"
    : "display: flex; flex-wrap: wrap; gap: 8px; padding: 14px 8px 14px;";

  render(
    html`
      ${items.map((item) => {
        const exam = isExam(item.name);
        return html`
          <a
            href="${item.href}"
            target="_blank"
            rel="noreferrer"
            class="badge ${exam ? "" : "badge-success"} gap-1 no-underline"
            style="${betaV2Active
              ? "font-weight: 600; font-size: 0.875rem; line-height: 1.2; padding: 0.45rem 0.75rem; border-radius: 10px;"
              : "font-weight: 700;"} ${exam
              ? "background: #ed8179; color: #fff; border-color: #ed8179;"
              : ""}"
          >
            ${item.name}
          </a>
        `;
      })}
    `,
    wrapper,
  );

  shadow.appendChild(wrapper);
  hFull.appendChild(host);
}

function findCard(): HTMLElement | null {
  const cards = document.querySelectorAll<HTMLElement>(".bg-white.md\\:h-96");
  return (
    [...cards].find((c) => {
      const titleEl = c.querySelector("[class*='uppercase']");
      return titleEl?.textContent?.trim().toUpperCase() === "PROJECTS";
    }) ?? null
  );
}

function collectItems(card: HTMLElement): { name: string; href: string }[] {
  const ul = card.querySelector(".h-full ul");
  const lis = ul?.querySelectorAll("li");
  if (lis && lis.length > 0) {
    const items: { name: string; href: string }[] = [];
    for (const li of lis) {
      const a = li.querySelector("a");
      if (!a) continue;
      items.push({ name: a.textContent?.trim() || "", href: a.href });
    }
    return items;
  }
  const enhanced = card.querySelector(".flex.flex-col.gap-2");
  if (enhanced) {
    const items: { name: string; href: string }[] = [];
    const divs = enhanced.querySelectorAll(":scope > div");
    for (let j = 0; j < Math.min(divs.length, 5); j++) {
      const a = divs[j].querySelector("a");
      if (!a) continue;
      items.push({ name: a.textContent?.trim() || "", href: a.href });
    }
    return items;
  }
  return [];
}

function applyBadges(): void {
  const card = findCard();
  if (!card) return;
  if (document.getElementById(SHADOW_ID)) return;
  const items = collectItems(card);
  if (items.length === 0) return;
  insertBadges(card, items);
}

export async function initProjectBadges() {
  if (projectBadgesInitialized) return;
  projectBadgesInitialized = true;

  if (
    !IS_PROFILE_V3 ||
    !(location.pathname === "/" || location.pathname.startsWith("/users"))
  )
    return;

  betaV2Active = await isBetaV2Active();

  await waitFor(() => findCard() !== null, 3000).then((ok) => {
    if (ok) applyBadges();
  });

  const schedule = () => {
    if (badgesDebounce !== null) return;
    badgesDebounce = window.setTimeout(() => {
      badgesDebounce = null;
      applyBadges();
    }, 300);
  };

  if (!badgesObserver) {
    badgesObserver = new MutationObserver(() => schedule());
    badgesObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener(
      "pagehide",
      () => {
        badgesObserver?.disconnect();
        badgesObserver = null;
      },
      { once: true },
    );
  }
}