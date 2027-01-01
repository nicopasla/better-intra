import { runTour, type TourStep } from "../../utils/tour.ts";
import { unlockPageScroll } from "../../utils/modal-scroll-lock.ts";
import { burstConfetti } from "../../utils/confetti.ts";
import {
  closeFriendsTourPreview,
  openFriendsTourPreview,
} from "../friends/friends.ui.ts";

const SEEN_KEY = "PROFILE_V2_TOUR_SEEN";
const HOST_ID = "profile-v2-tour-host";

function sidebarPanel(): HTMLElement | null {
  return (
    document
      .getElementById("ft-sidebar-panels-host")
      ?.shadowRoot?.querySelector<HTMLElement>(".ft-panel") ?? null
  );
}

function sidebarButton(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector);
}

function clickSidebar(selector: string): void {
  sidebarButton(selector)?.click();
}

function closeSidebarPanel(): void {
  const panel = sidebarPanel();
  if (!panel) return;
  const close = panel.querySelector<HTMLButtonElement>(".ft-panel-close");
  if (close) {
    close.click();
    return;
  }
  if (panel.classList.contains("ft-avatar-menu")) {
    document
      .querySelector<HTMLButtonElement>('[data-tool="avatar"] .ft-avatar-btn')
      ?.click();
  }
}

async function waitForElement<T extends HTMLElement>(
  getter: () => T | null,
  timeoutMs = 2500,
): Promise<T | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const el = getter();
    if (el) return el;
    await new Promise((r) => setTimeout(r, 80));
  }
  return getter();
}

let hostHome: Node | null = null;

function moveTourHostInto(target: HTMLElement): void {
  const host = document.getElementById(HOST_ID);
  if (!host || host.parentElement === target) return;
  hostHome ??= host.parentNode;
  target.appendChild(host);
}

function restoreTourHost(): void {
  const host = document.getElementById(HOST_ID);
  if (!host || !hostHome) return;
  hostHome.appendChild(host);
  hostHome = null;
}

function closeDialogById(id: string): void {
  restoreTourHost();
  const dialog = document.getElementById(id) as HTMLDialogElement | null;
  if (!dialog) return;
  if (dialog.open) dialog.close();
  if (id === "students-dialog") {
    dialog.remove();
    unlockPageScroll();
  }
}

function closeAllTourPanels(): void {
  clearSourcePulse();
  restoreTourHost();
  closeDialogById("students-dialog");
  closeDialogById("cluster-map-dialog");
  closeDialogById("hub-dialog");
  closeSidebarPanel();
  closeFriendsTourPreview();
  void import("../profile/students/data.ts").then((m) =>
    m.setStudentsTourPreview(false),
  );
  void import("../clusters/map-dialog/occupancy.ts").then((m) =>
    m.setClustersTourPreview(false),
  );
}

const friendsDropdownOpen = (): HTMLElement | null => {
  const host = document.getElementById("friends-widget-host");
  const dropdown = host?.shadowRoot?.querySelector<HTMLElement>(
    ".friends-dropdown",
  );
  return dropdown && !dropdown.classList.contains("closed") ? dropdown : null;
};

const TOUR_ANIM_STYLE_ID = "ft-v2-tour-anim-style";

function injectTourAnimStyles(): void {
  if (document.getElementById(TOUR_ANIM_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = TOUR_ANIM_STYLE_ID;
  style.textContent = `
    @keyframes ft-tour-source-ring {
      0% { transform: scale(0.9); opacity: 0.85; }
      100% { transform: scale(1.35); opacity: 0; }
    }
    .ft-tour-source {
      position: relative !important;
      z-index: 2;
    }
    .ft-tour-source::after {
      content: "";
      position: absolute;
      inset: 4px;
      border-radius: 12px;
      border: 2px solid #00babc;
      box-shadow: 0 0 12px rgba(0, 186, 188, 0.6);
      pointer-events: none;
      animation: ft-tour-source-ring 1.1s ease-out infinite;
    }
    @keyframes ft-tour-source-glow {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.45); }
    }
    .ft-tour-source {
      animation: ft-tour-source-glow 1.1s ease-in-out infinite;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function pulseSource(selector: string): HTMLElement | null {
  clearSourcePulse();
  const button =
    document.querySelector<HTMLElement>(selector) ??
    document.querySelector<HTMLElement>(
      selector.split(",")[0]?.trim() || selector,
    );
  if (button) {
    button.classList.add("ft-tour-source");
    button.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  return button;
}

function clearSourcePulse(): void {
  document
    .querySelectorAll<HTMLElement>(".ft-tour-source")
    .forEach((el) => el.classList.remove("ft-tour-source"));
}

function animateOpenFrom(source: HTMLElement | null, target: HTMLElement): void {
  requestAnimationFrame(() => {
    const targetRect = target.getBoundingClientRect();
    if (!targetRect.width || !targetRect.height) return;
    let dx = 0;
    let dy = 0;
    if (source) {
      const sourceRect = source.getBoundingClientRect();
      dx =
        sourceRect.left +
        sourceRect.width / 2 -
        (targetRect.left + targetRect.width / 2);
      dy =
        sourceRect.top +
        sourceRect.height / 2 -
        (targetRect.top + targetRect.height / 2);
    }
    // Translate only (no scale): layout measurements inside the dialog (the
    // cluster map seat geometry in particular) must not see a scaled box.
    target.animate(
      [
        { transform: `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`, opacity: 0 },
        { transform: "translate(0, 0)", opacity: 1 },
      ],
      {
        duration: 300,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    );
  });
}

/**
 * Debug: set `localStorage.ft_v2_tour_debug = "1"` (or append `?ft_v2_tour=1`)
 * to show the tour on every profile reload.
 */
function isDebugTourForced(): boolean {
  try {
    return (
      localStorage.getItem("ft_v2_tour_debug") === "1" ||
      new URLSearchParams(location.search).has("ft_v2_tour")
    );
  } catch {
    return false;
  }
}

const STEPS: TourStep[] = [
  {
    target: () => document.body,
    center: true,
    title: "Profile v2 beta tour",
    body: "Quick tour of the redesigned sidebar: Friends, Projects, Meta, Students, Clusters, Settings and your account menu. Use Next to continue or Skip to close.",
    placement: "bottom",
  },
  {
    target: "#ft-sidebar-tools",
    title: "Better Intra sidebar tools",
    body: "Friends, Projects, Meta and your account menu now live directly in the sidebar.",
    placement: "right",
  },
  {
    target: () =>
      friendsDropdownOpen() ??
      sidebarButton('[data-tool="friends"] .ft-tool-btn') ??
      sidebarButton("#ft-sidebar-tools"),
    title: "Friends in the sidebar",
    body: "Open your friends panel from the sidebar, with online status, levels and points.",
    placement: "right",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource('[data-tool="friends"] .ft-tool-btn');
      void openFriendsTourPreview().then(async () => {
        if (!friendsDropdownOpen()) {
          clickSidebar('[data-tool="friends"] .ft-tool-btn');
        }
        const panel = await waitForElement(friendsDropdownOpen, 1500);
        if (panel) {
          requestAnimationFrame(() => animateOpenFrom(source, panel));
        }
      });
    },
    onLeave: () => {
      clearSourcePulse();
      closeFriendsTourPreview();
    },
  },
  {
    target: () =>
      sidebarPanel() ??
      sidebarButton('[data-tool="projects"] .ft-tool-btn') ??
      sidebarButton('a.py-5[href^="https://projects.intra.42.fr"]') ??
      sidebarButton("#ft-sidebar-tools"),
    title: "Projects",
    body: "Open the Projects panel from the sidebar to jump between your projects and the Holy Graph.",
    placement: "right",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource(
        '[data-tool="projects"] .ft-tool-btn, a.py-5[href^="https://projects.intra.42.fr"]',
      );
      if (!sidebarPanel())
        clickSidebar(
          '[data-tool="projects"] .ft-tool-btn, a.py-5[href^="https://projects.intra.42.fr"]',
        );
      void waitForElement(sidebarPanel).then((panel) => {
        if (panel) animateOpenFrom(source, panel);
      });
    },
    onLeave: () => {
      clearSourcePulse();
      closeSidebarPanel();
    },
  },
  {
    target: () =>
      sidebarPanel() ??
      sidebarButton('a.py-5[href^="https://meta.intra.42.fr"]') ??
      sidebarButton("#ft-sidebar-tools"),
    title: "Meta",
    body: "Jump to Meta, cluster maps and other Meta tools from the sidebar.",
    placement: "right",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource('a.py-5[href^="https://meta.intra.42.fr"]');
      if (!sidebarPanel())
        clickSidebar('a.py-5[href^="https://meta.intra.42.fr"]');
      void waitForElement(sidebarPanel).then((panel) => {
        if (panel) animateOpenFrom(source, panel);
      });
    },
    onLeave: () => {
      clearSourcePulse();
      closeSidebarPanel();
    },
  },
  {
    target: () =>
      document.getElementById("students-dialog") ??
      sidebarButton("#ft-students-btn"),
    title: "Students",
    body: "Browse students and pisciners on your campus with levels and online status.",
    placement: "left",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource("#ft-students-btn");
      void (async () => {
        const data = await import("../profile/students/data.ts");
        data.setStudentsTourPreview(true);
        const mod = await import("../profile/students/index.ts");
        await mod.openStudentsDialog();
        const dialog = await waitForElement(
          () => document.getElementById("students-dialog"),
        );
        if (dialog) {
          moveTourHostInto(dialog);
          animateOpenFrom(source, dialog);
        }
      })();
    },
    onLeave: () => {
      clearSourcePulse();
      void import("../profile/students/data.ts").then((m) =>
        m.setStudentsTourPreview(false),
      );
      closeDialogById("students-dialog");
    },
  },
  {
    target: () =>
      document.getElementById("cluster-map-dialog") ??
      sidebarButton("#ft-clusters-btn"),
    title: "Cluster map",
    body: "See where everyone is sitting across every campus from the sidebar.",
    placement: "left",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource("#ft-clusters-btn");
      void (async () => {
        const occ = await import("../clusters/map-dialog/occupancy.ts");
        occ.setClustersTourPreview(true);
        const mod = await import("../clusters/map-dialog.ts");
        await mod.openClusterDialog();
        const dialog = await waitForElement(() =>
          document.getElementById("cluster-map-dialog"),
        );
        if (dialog) {
          moveTourHostInto(dialog);
          animateOpenFrom(source, dialog);
        }
      })();
    },
    onLeave: () => {
      clearSourcePulse();
      void import("../clusters/map-dialog/occupancy.ts").then((m) =>
        m.setClustersTourPreview(false),
      );
      closeDialogById("cluster-map-dialog");
    },
  },
  {
    target: () =>
      document.getElementById("hub-dialog") ?? sidebarButton("#hub-gear-btn"),
    title: "Better Intra settings",
    body: "Open all Better Intra settings here: themes, features, backup, cloud sync and more.",
    placement: "left",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource("#hub-gear-btn");
      if (!document.getElementById("hub-dialog")) clickSidebar("#hub-gear-btn");
      void waitForElement(() => document.getElementById("hub-dialog")).then(
        (dialog) => {
          if (dialog) {
            moveTourHostInto(dialog);
            animateOpenFrom(source, dialog);
          }
        },
      );
    },
    onLeave: () => {
      clearSourcePulse();
      closeDialogById("hub-dialog");
    },
  },
  {
    target: () =>
      sidebarPanel() ??
      sidebarButton('[data-tool="avatar"] .ft-avatar-btn') ??
      sidebarButton("#ft-sidebar-tools"),
    title: "Account menu",
    body: "Use the sidebar avatar to open your account menu, profile and Better Intra settings.",
    placement: "right",
    onEnter: () => {
      injectTourAnimStyles();
      const source = pulseSource('[data-tool="avatar"] .ft-avatar-btn');
      if (!sidebarPanel())
        clickSidebar('[data-tool="avatar"] .ft-avatar-btn');
      void waitForElement(sidebarPanel).then((panel) => {
        if (panel) animateOpenFrom(source, panel);
      });
    },
    onLeave: () => {
      clearSourcePulse();
      closeSidebarPanel();
    },
  },
];

let scheduled = false;
let launched = false;

async function waitForTarget(selector: string, timeoutMs = 4000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (document.querySelector(selector)) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return !!document.querySelector(selector);
}

const SIDEBAR_READY_SELECTORS = [
  "#ft-sidebar-tools",
  '[data-tool="friends"] .ft-tool-btn',
];

const PROFILE_READY_SELECTORS = [
  "#ft-sidebar-tools",
  '[data-tool="friends"] .ft-tool-btn',
  '[data-tool="projects"] .ft-tool-btn',
  'a.py-5[href^="https://meta.intra.42.fr"]',
  "#ft-students-btn",
  "#ft-clusters-btn",
  "#hub-gear-btn",
  '[data-tool="avatar"] .ft-avatar-btn',
];

/**
 * Wait until the profile's async widgets (header, cards, sidebar tools) have
 * mounted so the tour always gets the same set of steps instead of starting
 * with a partial DOM.
 */
async function waitForProfileTourReady(timeoutMs = 5000): Promise<void> {
  await waitForTarget(SIDEBAR_READY_SELECTORS[0], 3000);
  const deadline = Date.now() + timeoutMs;
  let lastCount = -1;
  let stableSince = Date.now();
  while (Date.now() < deadline) {
    const count = PROFILE_READY_SELECTORS.filter((sel) =>
      document.querySelector(sel),
    ).length;
    if (count !== lastCount) {
      lastCount = count;
      stableSince = Date.now();
    } else if (
      count === PROFILE_READY_SELECTORS.length &&
      SIDEBAR_READY_SELECTORS.every((sel) => document.querySelector(sel))
    ) {
      break;
    } else if (Date.now() - stableSince >= 900) {
      break;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  await waitForTarget(SIDEBAR_READY_SELECTORS[1], 1500);
}

export async function maybeStartV2Tour(): Promise<void> {
  if (scheduled || launched) return;
  scheduled = true;
  try {
    const debugForce = isDebugTourForced();
    if (!debugForce) {
      const stored = await chrome.storage.local.get(SEEN_KEY);
      if (stored[SEEN_KEY]) return;
    }

    if (!(await waitForTarget(".ft-ph-header"))) return;
    await waitForProfileTourReady();

    // Do not stack on top of the welcome screen or its tour.
    const welcomeOpen = () =>
      !!(
        document.getElementById("welcome-dialog") ||
        document.getElementById("welcome-tour-host")
      );
    if (welcomeOpen()) {
      const deadline = Date.now() + 60_000;
      while (welcomeOpen() && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 500));
      }
      if (welcomeOpen()) return;
    }

    launched = true;
    if (!debugForce) {
      await chrome.storage.local.set({ [SEEN_KEY]: true });
    }
    await runTour({
      steps: STEPS,
      hostId: HOST_ID,
      scrimOpacity: 0,
      onEnd: () => {
        closeAllTourPanels();
      },
      onFinish: () => {
        burstConfetti();
      },
    });
  } finally {
    // Allow a retry on the next profile navigation if the tour was skipped
    // because the page was not ready yet.
    scheduled = false;
  }
}
