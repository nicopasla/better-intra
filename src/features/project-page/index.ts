import { FEEDBACKS_CSS } from "./css/feedbacks.ts";
import { GRAPH_CSS } from "./css/graph.ts";
import { LIST_CSS } from "./css/list.ts";
import { NAVBAR_CSS } from "./css/navbar.ts";
import { PROJECT_CSS } from "./css/project.ts";
import { SIDEBAR_CSS } from "./css/sidebar.ts";
import { initChartCollapse } from "./decorators/chart-collapse.ts";
import { initNavbarPin } from "./decorators/navbar-pin.ts";
import { decorateOutstandingRatings } from "./decorators/outstanding-star.ts";
import { decorateRegistrationsStats } from "./decorators/registrations-stats.ts";
import { decorateSkillLists } from "./decorators/skill-chips.ts";
import { decorateSummaryFacts } from "./decorators/summary-facts.ts";
import { decorateMoulinetteResults } from "./decorators/moulinette-tests.ts";
import { decorateTeamCorrectors } from "./decorators/team-correctors.ts";
import { initTooltips } from "./decorators/tooltips.ts";
import { decorateTeamFeedback } from "./decorators/team-feedback.ts";
import { decorateTeamUsers } from "./decorators/team-users.ts";
import { initRestoreButton } from "./restore.ts";
import { initGraphFit } from "./graph/fit.ts";
import { initGraphHelp } from "./graph/help.ts";
import { initGraphDescription } from "./graph/description.ts";

const STYLE_ID = "ft-project-page-styles";

/** One stylesheet for every projects.intra.42.fr page. */
const CSS = [
  NAVBAR_CSS,
  SIDEBAR_CSS,
  PROJECT_CSS,
  LIST_CSS,
  GRAPH_CSS,
  FEEDBACKS_CSS,
].join("\n");

let watching = false;
let observer: MutationObserver | null = null;
let timer = 0;

/** Re-runs the DOM-side tweaks (chips, graph buttons), page-appropriate. */
function refresh(): void {
  initNavbarPin();
  initTooltips();

  if (document.getElementById("project-show")) {
    decorateSummaryFacts();
    decorateRegistrationsStats();
    decorateSkillLists();
    initChartCollapse();
  }
  if (document.querySelector(".corrected-item")) decorateTeamFeedback();
  if (document.querySelector(".correction-comment-item")) {
    decorateMoulinetteResults();
  }
  if (document.querySelector(".scaleteam-list-item")) {
    decorateOutstandingRatings();
  }
  if (document.querySelector(".team-item")) decorateTeamCorrectors();
  if (document.querySelector(".team-user-item")) decorateTeamUsers();

  if (
    document.querySelector(".graph-canvas") ||
    document.getElementById("graph_description")
  ) {
    initGraphHelp();
    initGraphDescription();
    initGraphFit();
  }
}

/** Runs a refresh without letting its own mutations retrigger the observer. */
function runRefresh(): void {
  observer?.disconnect();
  try {
    refresh();
  } finally {
    if (observer && document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }
}

function scheduleRefresh(): void {
  if (document.hidden || timer) return;
  timer = window.setTimeout(() => {
    timer = 0;
    runRefresh();
  }, 120);
}

/** Injects the project-page tweaks once per page. */
export function initProjectPageStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  observer = new MutationObserver(scheduleRefresh);
  runRefresh();
  initRestoreButton();
  if (watching || !document.body) return;
  watching = true;
  observer.observe(document.body, { childList: true, subtree: true });
}
