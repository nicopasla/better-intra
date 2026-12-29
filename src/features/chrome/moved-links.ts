/**
 * Secondary Intra apps that our sidebar declutter hides from the main rail
 * and surfaces in the "More" panel (and in Meta's own side menu).
 */
export interface MovedLink {
  label: string;
  /** Fallback destination when the rail doesn't provide one. */
  href: string;
  /** Hostname (or parent hostname) the link points at. */
  host: string;
}

export const MOVED_LINKS: readonly MovedLink[] = [
  {
    label: "E-learning",
    href: "https://elearning.intra.42.fr/",
    host: "elearning.intra.42.fr",
  },
  {
    label: "Forum",
    href: "https://stackoverflowteams.com/",
    host: "stackoverflowteams.com",
  },
  {
    label: "Companies",
    href: "https://companies.intra.42.fr/",
    host: "companies.intra.42.fr",
  },
] as const;

/** Returns the moved-link entry an anchor points at, if any. */
export function matchMovedLink(
  href: string,
  base = location.href,
): MovedLink | null {
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  return (
    MOVED_LINKS.find(
      (link) =>
        url.hostname === link.host || url.hostname.endsWith("." + link.host),
    ) ?? null
  );
}

/** CSS selector matching anchors to a moved app inside `scope`. */
export function movedLinkSelector(scope: string): string {
  return MOVED_LINKS.map(
    (link) => `${scope} a[href^="https://${link.host}"]`,
  ).join(", ");
}
