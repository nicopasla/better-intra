import { updateEventFilters, injectEventsSelect } from "./events/events.ts";
import { initAgendaHeader } from "./events/agenda-header.ts";
import { findSlotsButton, redirectDefenseLinks } from "./shortcuts.ts";
import { replaceMoulinetteImage } from "./moulinette.ts";
import {
  holdAvatar,
  injectCustomStyles,
  releaseAvatar,
  resyncVisuals,
  updateVisuals,
} from "./visuals.ts";
import { handleProfileRedirect } from "./highlight.ts";
import { initLayoutManager } from "./layout.ts";
import { initMilestones } from "./milestones.ts";
import { initHeaderRedesign } from "./header-redesign.ts";
import { initFreezeCard } from "./freeze.ts";
import { findProfileCard, initProfileCardStyling } from "./profile-card.ts";
import { initCampusFlag } from "./campus-flags.ts";
import { injectFriendsWidget } from "../friends/friends.ui.ts";
import { colorTrackerBadge } from "../logtime/tracker-card.ts";
import { initAchievements } from "./achievements.ts";
import { initMarks } from "./marks.ts";
import { initProjectBadges } from "./project-badges.ts";
import { initProjectsSort } from "./projects-sort.ts";
import { initRouletteStats } from "./roulette-stats.ts";
import { initEvaluations } from "./evaluations.ts";
import {
  initBadges,
  applyTitleBadgeWrap,
  initBadgeRelocation,
} from "./badges.ts";
import { initTranscript } from "./transcript.ts";
import { initPace } from "./pace.ts";
import { initBlackholeMode } from "./blackhole.ts";
import { initGroupColors } from "./group-colors.ts";
import { ensureCampusData } from "../campus/campus.ts";
import { ensureThemeApplied } from "./theme/theme-manager.ts";

const waitForBody = () =>
  document.body
    ? Promise.resolve()
    : new Promise<void>((r) => {
        const id = setInterval(() => {
          if (document.body) {
            clearInterval(id);
            r();
          }
        }, 10);
      });

export async function initProfile() {
  injectCustomStyles();
  void initBlackholeMode();
  await waitForBody();
  if (location.origin === "https://projects.intra.42.fr") {
    await redirectDefenseLinks();
    replaceMoulinetteImage();
  }
  if (location.origin !== "https://profile-v3.intra.42.fr") return;

  void initCampusFlag();
  void ensureCampusData();
  initGroupColors();
  void initAgendaHeader();
  void initHeaderRedesign();

  let isUpdating = false;
  let needsRerun = false;
  let initialised = false;
  let appearanceTimer: number | null = null;

  const scheduleAppearanceResync = () => {
    if (document.hidden || appearanceTimer !== null) return;
    appearanceTimer = window.setTimeout(async () => {
      appearanceTimer = null;
      if (document.hidden || isUpdating) return;
      try {
        if (!resyncVisuals()) await updateVisuals();
        await ensureThemeApplied();
      } catch (error) {
        console.error("Better Intra: appearance resync failed:", error);
      }
    }, 50);
  };

  const scheduleUpdate = () => {
    needsRerun = false;
    requestAnimationFrame(() => updateUI());
  };

  const updateUI = async () => {
    if (isUpdating) return;
    isUpdating = true;
    try {
      await updateVisuals();
      if (location.pathname === "/" || location.pathname.startsWith("/users")) {
        if (!findProfileCard()) return;
        initialised = true;

        void import("./birthday.ts").then((m) => m.maybeCelebrateBirthday());

        // Fire-and-forget: features with >2s timeouts or slow network fetches
        initFreezeCard();
        injectFriendsWidget();
        if (location.pathname === "/") colorTrackerBadge();
        const pendingFeatures = Promise.allSettled([
          initLayoutManager(),
          initProfileCardStyling(),
          initAchievements(),
          initMarks(),
          initProjectBadges(),
          initProjectsSort(),
          initRouletteStats(),
          initEvaluations(),
          findSlotsButton(),
          injectEventsSelect(),
          updateEventFilters(),
          initAgendaHeader(),
          handleProfileRedirect(),
          initMilestones(),
          initHeaderRedesign(),
          initBadges(),
          applyTitleBadgeWrap(),
          initBadgeRelocation(),
          initTranscript(),
          initPace(),
        ]);
        if (location.pathname === "/") {
          void import("./v2-tour.ts").then((m) => m.maybeStartV2Tour());
        }
        await pendingFeatures;
      }
    } finally {
      isUpdating = false;
      if (needsRerun) {
        scheduleUpdate();
      } else if (initialised && location.pathname.startsWith("/users")) {
        stopObserver();
      }
    }
  };

  holdAvatar();

  const OWN_SELECTOR =
    "#hub-dialog,#logtime-shadow-wrapper,#shortcuts-shadow-wrapper,#friends-widget-host,#ft-floating-tooltip,#profile-modal-host,#ft-blackhole-v2,#ft-announcement-banner,#ft-v2-warning,#welcome-dialog,#welcome-tour-host,#ft-sidebar-tools,#ft-sidebar-panels-host,#ft-sidebar-debug-host";

  const isOwnNode = (node: Node): boolean => {
    if (!(node instanceof Element)) return false;
    return (
      node.matches(OWN_SELECTOR) ||
      !!node.closest(OWN_SELECTOR) ||
      !!node.querySelector(OWN_SELECTOR)
    );
  };

  const isOwnMutation = (m: MutationRecord): boolean => {
    const nodes = [...m.addedNodes, ...m.removedNodes];
    if (nodes.length > 0) return nodes.every(isOwnNode);
    return isOwnNode(m.target);
  };

  const observer = new MutationObserver((mutations) => {
    if (mutations.every(isOwnMutation)) return;
    if (isUpdating) {
      needsRerun = true;
    } else {
      scheduleUpdate();
    }
  });

  let observerActive = false;
  let observerStopTimer: number | null = null;

  function stopObserver(): void {
    if (observerStopTimer !== null) {
      window.clearTimeout(observerStopTimer);
      observerStopTimer = null;
    }
    if (observerActive) {
      observer.disconnect();
      observerActive = false;
    }
    releaseAvatar();
  }

  function startObserver(durationMs: number): void {
    if (!document.body) return;
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    observerActive = true;
    if (observerStopTimer !== null) {
      window.clearTimeout(observerStopTimer);
    }
    observerStopTimer = window.setTimeout(stopObserver, durationMs);
  }

  startObserver(location.pathname === "/" ? 30000 : 10000);
  scheduleUpdate();

  // Intra can re-render the profile or reset the document while the tab sits
  // in the background. Re-apply the cached visuals/theme when the tab wakes up
  // (and briefly watch the page again for a refresh triggered by the wake-up).
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    scheduleAppearanceResync();
    if (!observerActive) startObserver(3000);
  });
  window.addEventListener("pageshow", scheduleAppearanceResync);
  window.addEventListener("focus", scheduleAppearanceResync);

  const headObserver = new MutationObserver(scheduleAppearanceResync);
  const head = document.head || document.documentElement;
  if (head) headObserver.observe(head, { childList: true });

  window.addEventListener("pagehide", stopObserver, { once: true });
}
