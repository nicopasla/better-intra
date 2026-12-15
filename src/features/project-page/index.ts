import { FEEDBACKS_CSS } from "./css/feedbacks.ts";
import { GRAPH_CSS } from "./css/graph.ts";
import { LIST_CSS } from "./css/list.ts";
import { PROJECT_CSS } from "./css/project.ts";
import { SIDEBAR_CSS } from "./css/sidebar.ts";
import { initChartCollapse } from "./decorators/chart-collapse.ts";
import { decorateOutstandingRatings } from "./decorators/outstanding-star.ts";
import { decorateRegistrationsStats } from "./decorators/registrations-stats.ts";
import { decorateSkillLists } from "./decorators/skill-chips.ts";
import { decorateSummaryFacts } from "./decorators/summary-facts.ts";
import { decorateMoulinetteResults } from "./decorators/moulinette-tests.ts";
import { decorateTeamCorrectors } from "./decorators/team-correctors.ts";
import { decorateTeamFeedback } from "./decorators/team-feedback.ts";
import { decorateFeedbackRatings } from "./decorators/feedback-ratings.ts";
import { decorateTeamUsers } from "./decorators/team-users.ts";
import { initRestoreButton } from "./restore.ts";
import { initGraphFit } from "./graph/fit.ts";
import { initGraphHelp } from "./graph/help.ts";
import { initGraphDescription } from "./graph/description.ts";

const STYLE_ID = "ft-project-page-styles";

/** One stylesheet for every projects.intra.42.fr page. */
const CSS = [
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

  if (document.getElementById("project-show")) {
    decorateSummaryFacts();
    decorateRegistrationsStats();
    decorateSkillLists();
    initChartCollapse();
  }
  if (document.querySelector(".corrected-item")) decorateTeamFeedback();
  if (document.querySelector(".correction-comment-body .feedback-item")) {
    decorateFeedbackRatings();
  }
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

  // Keep the beta chip alive across Intra re-renders/navigations.
  initRestoreButton();
}

function ensureStyle(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(style);
}

/** Runs a refresh without letting its own mutations retrigger the observer. */
function runRefresh(): void {
  observer?.disconnect();
  try {
    ensureStyle();
    refresh();
  } finally {
    if (observer && document.documentElement) {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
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

/** Injects the project-page tweaks (idempotent across Turbolinks swaps). */
export function initProjectPageStyles(): void {
  ensureStyle();
  if (!observer) observer = new MutationObserver(scheduleRefresh);
  runRefresh();
  initRestoreButton();
  if (watching || !document.documentElement) return;
  watching = true;
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}
