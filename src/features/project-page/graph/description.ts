/**
 * Holy Graph project popup: the whole header opens the project page, and the
 * buttons open the visitor's project or the visited user's project.
 */

import {
  getGraphProjects,
  type GraphProject,
} from "./project-data.ts";

const ACTIONS_ID = "ft-graph-actions";
const HEADER_FACTS_CLASS = "ft-graph-header-facts";
const PREREQ_ID = "ft-graph-prereq";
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

function factChip(text: string, modifier: string): HTMLElement {
  const chip = document.createElement("span");
  chip.className = `ft-graph-fact ${modifier}`;
  chip.textContent = text;
  return chip;
}

function renderHeaderFacts(facts: HTMLElement, project: GraphProject): void {
  const chips: HTMLElement[] = [];
  if (typeof project.difficulty === "number" && project.difficulty > 0) {
    chips.push(factChip(`${project.difficulty} XP`, "ft-graph-fact--xp"));
  }
  facts.replaceChildren(...chips);
  facts.hidden = chips.length === 0;
}

async function fillHeaderFacts(facts: HTMLElement, slug: string): Promise<void> {
  const projects = await getGraphProjects();
  if (!facts.isConnected || facts.dataset.slug !== slug) return;
  const project = projects.get(slug);
  if (!project) {
    facts.replaceChildren();
    facts.hidden = true;
  } else {
    renderHeaderFacts(facts, project);
  }
  facts.dataset.ready = "1";
}

/** XP and duration ride along in the header, before the status badge. */
function ensureHeaderFacts(panel: HTMLElement, slug: string): void {
  const header = panel.querySelector<HTMLElement>(".header");
  if (!header) return;
  let facts = header.querySelector<HTMLElement>(`.${HEADER_FACTS_CLASS}`);
  if (!facts) {
    facts = document.createElement("span");
    facts.className = HEADER_FACTS_CLASS;
    const status = header.querySelector(".pull-right");
    if (status) header.insertBefore(facts, status);
    else header.appendChild(facts);
  }
  if (facts.dataset.slug === slug && facts.dataset.ready === "1") return;
  facts.dataset.slug = slug;
  facts.dataset.ready = "0";
  void fillHeaderFacts(facts, slug);
}

async function fillPrereq(details: HTMLDetailsElement, slug: string): Promise<void> {
  const projects = await getGraphProjects();
  if (!details.isConnected || details.dataset.slug !== slug) return;
  const rules = projects.get(slug)?.rules;
  if (!rules) {
    details.replaceChildren();
    details.hidden = true;
    details.dataset.ready = "1";
    return;
  }
  const summary = document.createElement("summary");
  summary.textContent = "Prerequisites";
  const body = document.createElement("p");
  body.textContent = rules;
  details.replaceChildren(summary, body);
  details.hidden = false;
  details.dataset.ready = "1";
}

/** Prerequisites stay at the very bottom, under the action buttons. */
function ensurePrereq(panel: HTMLElement, slug: string): void {
  let details = panel.querySelector<HTMLDetailsElement>(`#${PREREQ_ID}`);
  if (!details) {
    details = document.createElement("details");
    details.id = PREREQ_ID;
    details.className = "ft-graph-rules";
    panel.appendChild(details);
  }
  if (details.dataset.slug === slug && details.dataset.ready === "1") return;
  details.dataset.slug = slug;
  details.dataset.ready = "0";
  void fillPrereq(details, slug);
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

  ensureHeaderFacts(panel, slug);
  ensurePrereq(panel, slug);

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

  // Warm the project map as soon as the graph controls exist, so the facts are
  // already available when the first popup opens.
  if (document.getElementById("graph_campus")) void getGraphProjects();

  // Intra rewrites the popup on hover; the document-level refresh is throttled,
  // so watch the panel itself to keep the header facts/actions present.
  if (!panel.dataset.ftObserved) {
    panel.dataset.ftObserved = "1";
    new MutationObserver(() => ensureActions(panel)).observe(panel, {
      childList: true,
      subtree: true,
    });
  }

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
