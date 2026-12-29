/**
 * Meta side menu (beta flag `v3_sidebar`, with the sidebar declutter): the
 * secondary apps hidden from the main rail (E-learning, Forum, Companies)
 * get a home in Meta's own sidebar column, so Meta stays the hub for them.
 */
import { MOVED_LINKS, matchMovedLink, movedLinkSelector } from "./moved-links.ts";

const STYLE_ID = "ft-meta-sidebar-style";
const LINK_ATTR = "data-ft-meta-link";

interface MetaLink {
  label: string;
  href: string;
  iconClass: string;
}

function collectLinks(): MetaLink[] {
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(".main-left-navbar a[href]"),
  );
  return MOVED_LINKS.map((def) => {
    const anchor = anchors.find(
      (a) => matchMovedLink(a.getAttribute("href") ?? "")?.label === def.label,
    );
    let href = def.href;
    if (anchor) {
      try {
        const resolved = new URL(
          anchor.getAttribute("href") ?? "",
          location.href,
        );
        if (resolved.protocol === "https:") href = resolved.href;
      } catch {
        // keep fallback
      }
    }
    const icon = anchor?.querySelector<HTMLElement>(
      '[class^="icon-"], [class*=" icon-"]',
    );
    return {
      label: def.label,
      href,
      iconClass: icon?.className ?? "",
    };
  });
}

function injectStyle(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
${movedLinkSelector("html.ft-meta-declutter .main-left-navbar")} {
  display: none !important;
}`;
  (document.head ?? document.documentElement).appendChild(style);
}

function tryInject(links: MetaLink[]): boolean {
  const list = document.querySelector<HTMLElement>(
    ".app-sidebar-left .sidebar-tags-list",
  );
  if (!list) return false;
  if (list.querySelector(`[${LINK_ATTR}]`)) return true;
  const anchor = list.querySelector(":scope > hr");
  for (const link of links) {
    const li = document.createElement("li");
    li.className = "sidebar-item";
    li.setAttribute(LINK_ATTR, "1");
    const a = document.createElement("a");
    a.className = "sidebar-link";
    a.href = link.href;
    if (link.iconClass) {
      const icon = document.createElement("span");
      icon.className = `${link.iconClass} inline text-center`;
      a.append(icon, " ", link.label);
    } else {
      a.textContent = link.label;
    }
    li.appendChild(a);
    list.insertBefore(li, anchor);
  }
  return true;
}

export function initMetaSidebar(): void {
  if (document.documentElement.classList.contains("ft-meta-declutter")) return;
  injectStyle();
  document.documentElement.classList.add("ft-meta-declutter");

  const links = collectLinks();
  const tryOnce = () => tryInject(links);
  if (tryOnce()) return;

  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts++;
    if (tryOnce() || attempts >= 20) {
      window.clearInterval(timer);
    }
  }, 500);
  window.addEventListener("pagehide", () => window.clearInterval(timer), {
    once: true,
  });
}
