/**
 * Holy Graph project popup: the whole header opens the project page, and the
 * buttons open the visitor's project or the visited user's project.
 */

const ACTIONS_ID = "ft-graph-actions";
const BUTTON_CLASS = "ft-graph-open-project";

function loginFromContext(): string | null {
  const url = new URL(window.location.href);
  const query = url.searchParams.get("login") ?? url.searchParams.get("user");
  if (query) return query;
  const match = url.pathname.match(/\/users\/([^/]+)/);
  return match?.[1] ?? null;
}

function ownLogin(): string | null {
  const node = document.querySelector<HTMLElement>("[data-login]");
  return node?.dataset.login?.trim() || null;
}

function makeButton(href: string, label: string, primary: boolean): HTMLAnchorElement {
  const link = document.createElement("a");
  link.className = primary
    ? BUTTON_CLASS
    : `${BUTTON_CLASS} ${BUTTON_CLASS}--secondary`;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = label;
  return link;
}

function ensureActions(panel: HTMLElement): void {
  const projectLink = panel.querySelector<HTMLAnchorElement>(".header a[href]");
  if (!projectLink) return;
  const slug = new URL(projectLink.href, window.location.href).pathname
    .split("/")
    .filter(Boolean)
    .pop();
  if (!slug) return;

  let actions = panel.querySelector<HTMLElement>(`#${ACTIONS_ID}`);
  if (!actions) {
    actions = document.createElement("div");
    actions.id = ACTIONS_ID;
    panel.appendChild(actions);
  }

  const login = loginFromContext();
  const own = ownLogin();
  const signature = `${slug}|${login ?? ""}|${own ?? ""}`;
  // Replacing the buttons on every refresh would retrigger the page observer
  // in a loop; only rebuild when the project or the user actually changes.
  if (actions.dataset.signature === signature) return;
  actions.dataset.signature = signature;

  const buttons: HTMLAnchorElement[] = [
    makeButton(`/${slug}/mine`, "Open my project", true),
  ];
  if (login && login !== own) {
    buttons.push(
      makeButton(
        `/projects/${slug}/projects_users/${login}`,
        `Open ${login}'s project`,
        false,
      ),
    );
  }

  actions.replaceChildren(...buttons);
}

export function initGraphDescription(): void {
  const panel = document.getElementById("graph_description");
  if (!panel) return;

  if (!panel.dataset.ftHeaderClick) {
    panel.dataset.ftHeaderClick = "1";
    panel.addEventListener("click", (event) => {
      const target = event.target as Element | null;
      const header = target?.closest(".header");
      if (!header || !panel.contains(header)) return;
      // Let real links (and anything interactive) do their own thing.
      if (target?.closest("a, button, input, select, textarea")) return;
      const link = header.querySelector<HTMLAnchorElement>("a[href]");
      if (!link) return;
      window.location.assign(link.href);
    });
    // Intra re-renders the popup on hover, which can swallow the click: act on
    // the press itself for our own buttons.
    panel.addEventListener("mousedown", (event) => {
      const target = event.target as Element | null;
      const link = target?.closest<HTMLAnchorElement>(`.${BUTTON_CLASS}`);
      if (!link) return;
      event.preventDefault();
      window.open(link.href, "_blank", "noopener");
    });
  }

  ensureActions(panel);
}
