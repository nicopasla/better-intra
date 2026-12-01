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

/** Re-runs the DOM-side tweaks (chips, graph buttons). */
function refresh(): void {
  initNavbarPin();
  initTooltips();
  decorateSummaryFacts();
  decorateRegistrationsStats();
  decorateSkillLists();
  decorateMoulinetteResults();
  decorateTeamCorrectors();
  decorateTeamFeedback();
  decorateTeamUsers();
  decorateOutstandingRatings();
  initChartCollapse();
  initGraphHelp();
  initGraphDescription();
  initGraphFit();
}

/** Injects the project-page tweaks once per page. */
export function initProjectPageStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  refresh();
  initRestoreButton();
  if (watching || !document.body) return;
  watching = true;
  // Intra re-renders the summary on some navigations: redo the chips.
  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      refresh();
    });
  }).observe(document.body, { childList: true, subtree: true });
}
