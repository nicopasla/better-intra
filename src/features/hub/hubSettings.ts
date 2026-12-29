import { html, render } from "lit-html";
import { FeatureId, HUB_INFO } from "./hubSettings.data.ts";
import { getConfig, STATE_KEYS } from "../../config.ts";
import SETTINGS_SVG from "../../assets/svg/settings.svg?raw";
import GRADUATION_CAP_SVG from "../../assets/svg/graduation-cap.svg?raw";
import MAP_SVG from "../../assets/svg/map.svg?raw";
import SPARKLES_SVG from "../../assets/svg/sparkles.svg?raw";
import { openChangelogDialog } from "./changelog.ts";
import { getIsLight } from "../profile/theme/theme-manager.ts";
import { getActiveFeatures } from "./hubSettings.storage.ts";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { isPisciner } from "../../utils/intrapy.ts";

function findSidebarMainGroup(): HTMLDivElement | null {
  const profileLink = document.querySelector<HTMLAnchorElement>(
    'a[href="https://profile-v3.intra.42.fr"]',
  );
  return (
    profileLink?.closest<HTMLDivElement>("div.flex.flex-col.w-full") ||
    document.querySelector<HTMLDivElement>(
      "div.flex.flex-col.w-full:not(.pb-16)",
    ) ||
    document.querySelector<HTMLDivElement>(".main-left-navbar div._")
  );
}

/** Same injection as before: 25px and white like Intra's native sidebar SVGs. */
function sidebarIcon(svg: string): string {
  return svg
    .replace("<svg", '<svg width="25" height="25"')
    .replace('stroke="currentColor"', 'stroke="#fff"');
}

function renderGearButton(onClick: (e: Event) => void): ReturnType<typeof html> {
  return html`<a
    id="hub-gear-btn"
    class="py-5 w-full flex justify-center hover:opacity-100 opacity-40"
    href="#"
    @click="${(e: Event) => {
      e.preventDefault();
      onClick(e);
    }}"
  >
    ${unsafeHTML(sidebarIcon(SETTINGS_SVG))}
  </a>`;
}

function renderStudentsButton(
  onClick: (e: Event) => void,
): ReturnType<typeof html> {
  return html`<a
    id="ft-students-btn"
    class="py-5 w-full flex justify-center hover:opacity-100 opacity-40"
    href="#"
    data-tip="Students"
    data-tip-pos="right"
    @click="${(e: Event) => {
      e.preventDefault();
      onClick(e);
    }}"
  >
    ${unsafeHTML(sidebarIcon(GRADUATION_CAP_SVG))}
  </a>`;
}

function renderClustersButton(
  onClick: (e: Event) => void,
): ReturnType<typeof html> {
  return html`<a
    id="ft-clusters-btn"
    class="py-5 w-full flex justify-center hover:opacity-100 opacity-40"
    href="#"
    data-tip="Clusters"
    data-tip-pos="right"
    @click="${(e: Event) => {
      e.preventDefault();
      onClick(e);
    }}"
  >
    ${unsafeHTML(sidebarIcon(MAP_SVG))}
  </a>`;
}

function renderChangelogButton(
  onClick: (e: Event) => void,
  color: string,
): ReturnType<typeof html> {
  return html`<a
    id="ft-changelog-btn"
    class="relative py-5 w-full flex justify-center hover:opacity-100 opacity-40"
    style="color:${color};"
    href="#"
    data-tip="What's new"
    data-tip-pos="right"
    @click="${(e: Event) => {
      e.preventDefault();
      onClick(e);
    }}"
  >
    ${unsafeHTML(
      SPARKLES_SVG.replace(
        "<svg",
        `<svg width="24" height="24" stroke="${color}"`,
      ),
    )}
    <span
      class="absolute w-2 h-2 rounded-full bg-primary"
      style="top:14px; left:calc(50% + 7px);"
    ></span>
  </a>`;
}

let changelogSeenListener = false;

function ensureChangelogSeenListener(): void {
  if (changelogSeenListener) return;
  changelogSeenListener = true;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.CHANGELOG_LAST_SEEN_VERSION) {
      document.getElementById("ft-changelog-btn")?.remove();
    }
  });
  document.addEventListener("ft-changelog-seen", () => {
    document.getElementById("ft-changelog-btn")?.remove();
  });
}

export function mountGearButton(): void {
  ensureChangelogSeenListener();

  const open = async () => {
    const { openHubModal } = await import("./hubSettings.ui.ts");

    const active = await getActiveFeatures();

    await openHubModal(active);
  };

  const sidebar = findSidebarMainGroup();

  const openStudents = async () => {
    try {
      const login = await getConfig("CLOUD_LOGIN");
      if (login && (await isPisciner(login))) {
        alert("You need to be a student to access that.");
        return;
      }
      const { openStudentsDialog } =
        await import("../profile/students/index.ts");
      openStudentsDialog();
    } catch (err) {}
  };

  const openClusters = () => {
    void import("../clusters/map-dialog.ts")
      .then((m) => m.openClusterDialog())
      .catch(() => undefined);
  };

  void (async () => {
    if (!sidebar) return;

    const isLight = await getIsLight();
    const color = isLight ? "#1a1d24" : "#fff";

    if (
      (await getConfig("CLUSTERS_CAMPUS")) === "12" &&
      !document.getElementById("ft-students-btn")
    ) {
      const container = document.createElement("div");
      render(renderStudentsButton(openStudents), container);
      const anchor = sidebar.children[1] ?? sidebar.firstElementChild;
      if (anchor) {
        anchor.after(container.firstElementChild!);
      } else {
        sidebar.appendChild(container.firstElementChild!);
      }
    }

    if (!document.getElementById("ft-clusters-btn")) {
      const container = document.createElement("div");
      render(renderClustersButton(openClusters), container);
      const button = container.firstElementChild!;
      const studentsBtn = document.getElementById("ft-students-btn");
      const gearBtn = document.getElementById("hub-gear-btn");
      if (studentsBtn) {
        studentsBtn.after(button);
      } else if (gearBtn) {
        gearBtn.before(button);
      } else {
        sidebar.appendChild(button);
      }
    }

    const seenChangelog =
      (await getConfig("CHANGELOG_LAST_SEEN_VERSION")) === HUB_INFO.version;
    const changelogBtn = document.getElementById("ft-changelog-btn");
    if (!seenChangelog && !changelogBtn) {
      const container = document.createElement("div");
      render(
        renderChangelogButton(() => openChangelogDialog(), color),
        container,
      );
      const button = container.firstElementChild!;
      const gearBtn = document.getElementById("hub-gear-btn");
      if (gearBtn) {
        gearBtn.before(button);
      } else {
        sidebar.appendChild(button);
      }
    } else if (seenChangelog && changelogBtn) {
      changelogBtn.remove();
    }

    if (!document.getElementById("hub-gear-btn")) {
      const container = document.createElement("div");
      render(renderGearButton(open), container);
      sidebar.appendChild(container.firstElementChild!);
    }
  })();
}

export async function initHubSettings(): Promise<FeatureId[]> {
  const active = await getActiveFeatures();
  mountGearButton();
  // The sidebar can mount after us: poll briefly, but stop as soon as the
  // button is in place instead of running for the full window.
  if (!document.getElementById("hub-gear-btn")) {
    const hubInterval = setInterval(() => {
      mountGearButton();
      if (document.getElementById("hub-gear-btn")) clearInterval(hubInterval);
    }, 500);
    setTimeout(() => clearInterval(hubInterval), 10000);
    addEventListener("pagehide", () => clearInterval(hubInterval), {
      once: true,
    });
  }

  const pending = (await chrome.storage.local.get(
    STATE_KEYS.PENDING_OPEN_HUB,
  )) as {
    PENDING_OPEN_HUB?: boolean | FeatureId;
  };
  if (pending.PENDING_OPEN_HUB) {
    await chrome.storage.local.remove(STATE_KEYS.PENDING_OPEN_HUB);
    const { openHubModal } = await import("./hubSettings.ui.ts");
    const initialTab =
      typeof pending.PENDING_OPEN_HUB === "string"
        ? pending.PENDING_OPEN_HUB
        : undefined;
    await openHubModal(active, initialTab);
  }

  return active;
}
