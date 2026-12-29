/**
 * Parser for the projects site's own sidebar column ("Menu", "Your projects"),
 * fetched through the service worker and rendered in the v3 sidebar's Projects
 * panel. Kept free of DOM globals beyond DOMParser so it can be unit tested.
 */
export interface ProjectsMenuItem {
  name: string;
  href: string;
}

export interface ProjectsMenuGroup {
  title: string;
  items: ProjectsMenuItem[];
}

export const PROJECTS_HOME = "https://projects.intra.42.fr/";

export const FALLBACK_PROJECTS_MENU: ProjectsMenuGroup[] = [
  {
    title: "Menu",
    items: [
      { name: "My projects", href: PROJECTS_HOME },
      { name: "Projects list", href: "https://projects.intra.42.fr/projects" },
    ],
  },
];

function textOf(el: Element): string {
  return (el.textContent ?? "").replace(/\s+/g, " ").trim();
}

function resolveHref(raw: string | null, base: string): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Extracts titled link groups from `.app-sidebar-left` in sidebar HTML. */
export function parseSidebarMenu(
  htmlText: string,
  baseUrl: string = PROJECTS_HOME,
): ProjectsMenuGroup[] {
  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(htmlText, "text/html");
  } catch {
    return [];
  }
  const column = doc.querySelector(".app-sidebar-left");
  if (!column) return [];

  const groups: ProjectsMenuGroup[] = [];
  let current: ProjectsMenuGroup | null = null;
  const flush = () => {
    if (current && current.items.length > 0) groups.push(current);
    current = null;
  };

  for (const el of Array.from(column.children)) {
    if (el.matches(".marked-title")) {
      flush();
      current = { title: textOf(el), items: [] };
      continue;
    }
    const anchors = el.matches("a[href]")
      ? [el as HTMLAnchorElement]
      : Array.from(el.querySelectorAll<HTMLAnchorElement>("a[href]"));
    for (const anchor of anchors) {
      const name = textOf(anchor);
      if (!name) continue;
      const href = resolveHref(anchor.getAttribute("href"), baseUrl);
      if (!href) continue;
      if (!current) current = { title: "", items: [] };
      if (!current.items.some((item) => item.href === href)) {
        current.items.push({ name, href });
      }
    }
  }
  flush();

  // Deduplicate links across groups while keeping the sidebar's order.
  const seen = new Set<string>();
  return groups
    .map((group) => ({
      title: group.title,
      items: group.items.filter((item) => {
        if (seen.has(item.href)) return false;
        seen.add(item.href);
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0)
    .slice(0, 8);
}

/** Projects site's own sidebar menu. */
export function parseProjectsMenu(htmlText: string): ProjectsMenuGroup[] {
  return parseSidebarMenu(htmlText, PROJECTS_HOME);
}
