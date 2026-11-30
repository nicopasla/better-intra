/**
 * Registration statistics block ("N attempts / by M distinct students"): the
 * markup ships without a stable hook, so find it and tag it for the CSS.
 */

const CLASS = "ft-pp-registrations";

export function decorateRegistrationsStats(): void {
  if (document.querySelector(`.${CLASS}`)) return;

  const scope = document.getElementById("project-show") ?? document.body;

  // Known hook first (class or id).
  const direct =
    document.querySelector<HTMLElement>(".projects_registrations_stats") ??
    document.getElementById("projects_registrations_stats");
  if (direct) {
    direct.classList.add(CLASS);
    return;
  }

  // Fallback: the paragraph that mentions the distinct attempters. Walk up to
  // the nearest wrapper that also holds the stats <hr>.
  for (const p of scope.querySelectorAll<HTMLElement>("p")) {
    if (!/distinct students/i.test(p.textContent ?? "")) continue;
    let node = p.parentElement;
    while (node && node !== scope && node !== document.body) {
      if (node.querySelector("hr")) {
        node.classList.add(CLASS);
        return;
      }
      node = node.parentElement;
    }
    return;
  }
}
