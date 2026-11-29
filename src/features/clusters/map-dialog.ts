import { getConfig } from "../../config.ts";
import { fetchCampusList, getCampusExits } from "./clusters.data.ts";
import {
  getEffectiveTheme,
  getIsLight,
} from "../profile/theme/theme-manager.ts";
import { bindTooltips } from "../../utils/tooltip.ts";
import {
  lockPageScroll,
  unlockPageScroll,
} from "../../utils/modal-scroll-lock.ts";
import { makeResizable } from "../../utils/resizable-dialog.ts";
import {
  ACTIVE_SORT_DEFAULT,
  type ActiveSortMode,
} from "./map-dialog/render.ts";
import type { ActiveFilter, DialogState } from "./map-dialog/context.ts";
import { keyOf } from "./map-dialog/context.ts";
import {
  buildClusters,
  ensureClusterData,
  loadCluster,
  loadCampus,
  updateZoom,
} from "./map-dialog/map-load.ts";
import { loadOccupancy, reapplyOccupancy } from "./map-dialog/occupancy.ts";
import {
  setActiveFilter,
  toggleActiveSort,
} from "./map-dialog/active-sort.ts";
import { flashSeat } from "./map-dialog/glow.ts";
import { rerender } from "./map-dialog/tabs.ts";
import { updateCampusTime, updateDefaultSelect } from "./map-dialog/header.ts";
import { findClusterForSeat, whenIdle } from "./map-dialog/helpers.ts";
import {
  maybeStartClusterDialogTour,
  startClusterDialogTour,
} from "./map-dialog/tour.ts";
import { hasCloudSession, SEAT_REPORT_CAMPUS } from "./map-dialog/reports.ts";
import { loadClusterFriends } from "./map-dialog/friends.ts";
import { closeLegendMenu, setReportMode } from "./map-dialog/report-ui.ts";
import { findClusterForPlanZone } from "./map-dialog/plan.ts";

export {
  applyPseudoCluster,
  applyActivePresence,
  formatCampusClock,
  findClusterForSeat,
} from "./map-dialog/helpers.ts";

function positionMenu(menu: HTMLElement, trigger: HTMLElement): void {
  menu.style.top = "calc(100% + 4px)";
  menu.style.bottom = "auto";
  const rect = trigger.getBoundingClientRect();
  const menuHeight = menu.offsetHeight;
  const spaceBelow = window.innerHeight - rect.bottom - 8;
  const spaceAbove = rect.top - 8;
  if (spaceBelow < menuHeight && spaceAbove > spaceBelow) {
    menu.style.top = "auto";
    menu.style.bottom = "calc(100% + 4px)";
  }
}

/** Closes every header/map popover and restores its trigger's aria state. */
function closeAllPopovers(shadow: ShadowRoot): void {
  for (const [menuId, triggerId] of [
    ["campus-menu", "campus-trigger"],
    ["settings-panel", "settings-btn"],
    ["legend-menu", "legend-btn"],
  ] as const) {
    const menu = shadow.getElementById(menuId) as HTMLElement | null;
    if (menu) menu.style.display = "none";
    const trigger = shadow.getElementById(triggerId) as HTMLElement | null;
    trigger?.setAttribute("aria-expanded", "false");
    if (triggerId === "legend-btn") {
      trigger?.setAttribute("data-tip", "What the markers mean");
    }
  }
}

/** True while any header/map popover is open. */
function anyPopoverOpen(shadow: ShadowRoot): boolean {
  return (["campus-menu", "settings-panel", "legend-menu"] as const).some((id) =>
    isPopoverOpen(shadow.getElementById(id) as HTMLElement | null),
  );
}

/** Popovers start hidden from CSS, so only an inline `block` counts as open. */
function isPopoverOpen(el: HTMLElement | null): boolean {
  return el !== null && el.style.display === "block";
}

let opening: Promise<void> | null = null;

export function openClusterDialog(opts?: { seatId?: string }): Promise<void> {
  if (document.getElementById("cluster-map-dialog")) return Promise.resolve();
  if (opening) return opening;
  opening = openClusterDialogImpl(opts).finally(() => {
    opening = null;
  });
  return opening;
}

async function openClusterDialogImpl(opts?: { seatId?: string }) {
  if (document.getElementById("cluster-map-dialog")) return;

  const detectedCampus = (await getConfig("CLUSTERS_CAMPUS")) || "";

  const [presetKeyRaw, defaultId, showMarkersVal, cloudAuth, clusterFriends] =
    await Promise.all([
      getConfig("PROFILE_THEME_PRESET"),
      getConfig("CLUSTERS_DEFAULT_ID"),
      getConfig("CLUSTERS_SHOW_MARKERS"),
      hasCloudSession(),
      loadClusterFriends().catch(() => ({ list: new Set<string>(), me: null })),
    ]);
  const presetKey = (presetKeyRaw as string) || "dark";

  let activeSortMode: ActiveSortMode = ACTIVE_SORT_DEFAULT.mode;
  let activeNameDir: "asc" | "desc" = ACTIVE_SORT_DEFAULT.nameDir;
  let activeSinceDir: "asc" | "desc" = ACTIVE_SORT_DEFAULT.sinceDir;
  let activeFilter: ActiveFilter = "all";

  const savedActiveSort = (await chrome.storage.local.get(
    "MAP_ACTIVE_SORT",
  )) as {
    MAP_ACTIVE_SORT?: {
      mode?: "name" | "since";
      nameDir?: "asc" | "desc";
      sinceDir?: "asc" | "desc";
    };
  };
  const savedActiveSortData = savedActiveSort.MAP_ACTIVE_SORT;
  if (savedActiveSortData) {
    if (
      savedActiveSortData.mode === "name" ||
      savedActiveSortData.mode === "since"
    )
      activeSortMode = savedActiveSortData.mode;
    if (
      savedActiveSortData.nameDir === "asc" ||
      savedActiveSortData.nameDir === "desc"
    )
      activeNameDir = savedActiveSortData.nameDir;
    if (
      savedActiveSortData.sinceDir === "asc" ||
      savedActiveSortData.sinceDir === "desc"
    )
      activeSinceDir = savedActiveSortData.sinceDir;
  }

  const savedActiveWifi = (await chrome.storage.local.get(
    "MAP_ACTIVE_WIFI",
  )) as { MAP_ACTIVE_WIFI?: boolean };
  if (savedActiveWifi.MAP_ACTIVE_WIFI === true) activeFilter = "wifi";

  let campusOptions: { id: string; name: string; timezone?: string }[] = [];
  try {
    const manifest = await fetchCampusList();
    for (const c of manifest.campuses) {
      campusOptions.push({ id: c.id, name: c.name, timezone: c.timezone });
    }
    campusOptions.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
  } catch {}
  let activeCampusId = detectedCampus;
  if (activeCampusId && !campusOptions.some((c) => c.id === activeCampusId)) {
    activeCampusId = "";
  }
  if (!activeCampusId && campusOptions.length > 0) {
    activeCampusId = campusOptions[0].id;
  }
  const canReport = cloudAuth && activeCampusId === SEAT_REPORT_CAMPUS;

  const { clusters, hasMarkers } = await buildClusters(
    activeCampusId,
    detectedCampus,
  );
  const campusExits = (await getCampusExits(activeCampusId)) ?? null;

  const currentTheme =
    presetKey !== "dark" && presetKey !== "light"
      ? presetKey
      : await getEffectiveTheme();
  const targetSeat = opts?.seatId?.toLowerCase();
  const targetCluster = targetSeat
    ? findClusterForSeat(clusters, targetSeat)
    : undefined;
  let activeCluster = targetCluster ||
    (defaultId === "active"
      ? { id: "active", name: "Active" }
      : clusters.find((c) => c.id === defaultId)) ||
    clusters[0] || { id: "active", name: "Active" };

  const dialog = Object.assign(document.createElement("dialog"), {
    id: "cluster-map-dialog",
    className: "bg-transparent backdrop:bg-black/60",
  });
  Object.assign(dialog.style, {
    margin: "1.5rem auto auto auto",
    width: "min(1200px, calc(100dvw - 2rem))",
    height: "min(94dvh, 1400px)",
    borderRadius: "1rem",
    padding: "0",
    border: "none",
    background: "transparent",
  });

  const wrapper = document.createElement("div");
  wrapper.style.cssText =
    "display:flex;flex-direction:column;height:100%;overflow:hidden;";
  dialog.appendChild(wrapper);

  const shadow = wrapper.attachShadow({ mode: "closed" });

  const state: DialogState = {
    shadow,
    dialog,
    tabsState: {
      wired: new WeakSet(),
      overflowing: false,
      resizeObserver: null,
      measuredWidth: 0,
      measuredAt: 0,
      signature: "",
    },
    timers: { poll: null, clock: null, countdown: null, glow: null },
    campusOptions,
    activeCampusId,
    detectedCampus,
    currentTheme,
    clusters,
    activeCluster,
    defaultId,
    campusExits,
    zoomLevel: 1.0,
    defaultZoomLevel: 1.0,
    showMarkers: showMarkersVal,
    hasMarkers,
    markersAvailable: hasMarkers,
    seatPosCache: new Map(),
    svgViewBoxes: new Map(),
    seatGeomCache: new Map(),
    trimmedViewBoxes: new Map(),
    mapFetchedAt: new Map(),
    mapVersions: new Map(),
    overlay: null,
    parsedDocs: new Map(),
    loadId: 0,
    retryCount: 0,
    lastUpdated: 0,
    occupancyCache: null,
    wifiUsers: [],
    seatedUsers: [],
    activeUsers: [],
    flashingSeat: null,
    activeSortMode,
    activeNameDir,
    activeSinceDir,
    activeFilter,
    activeQuery: "",
    hasCloudAuth: cloudAuth,
    canReport,
    reportMode: false,
    friends: clusterFriends.list,
    me: clusterFriends.me,
  };
  state.onSeatReportSaved = () => reapplyOccupancy(state);

  let isMaximized = false;

  const applyMaximizeIcon = (maximized: boolean) => {
    const btn = shadow.getElementById("maximize-btn");
    if (btn) btn.classList.toggle("is-maximized", maximized);
  };

  const cleanupResize = makeResizable(dialog, {
    minWidth: 640,
    minHeight: 480,
    onResizeStart: () => {
      if (isMaximized) {
        isMaximized = false;
        dialog.style.margin = "1.5rem auto auto auto";
        const btn = shadow.getElementById("maximize-btn");
        if (btn) {
          applyMaximizeIcon(false);
          btn.dataset.tip = "Maximize";
        }
      }
    },
  });

  bindTooltips(shadow, getIsLight);

  const abortController = new AbortController();

  // Active-tab cards jump to the seat's map and pulse it, like a deep link.
  state.onOpenSeat = (seat) => {
    const cluster = findClusterForSeat(state.clusters, seat);
    if (!cluster) return;
    void loadCluster(state, cluster, abortController.signal).then(() => {
      if (abortController.signal.aborted) return;
      flashSeat(state, seat);
    });
  };

  let resizeObserver: ResizeObserver | null = null;
  let cleanedUp = false;
  let scrollLocked = false;

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (state.timers.poll) clearInterval(state.timers.poll);
    if (state.timers.countdown) clearInterval(state.timers.countdown);
    if (state.timers.clock) clearInterval(state.timers.clock);
    if (state.timers.glow) clearTimeout(state.timers.glow);
    state.timers.poll = null;
    state.timers.countdown = null;
    state.timers.clock = null;
    state.timers.glow = null;
    if (state.tabsState.resizeObserver) {
      state.tabsState.resizeObserver.disconnect();
      state.tabsState.resizeObserver = null;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    state.overlay = null;
    abortController.abort();
    if (scrollLocked) {
      scrollLocked = false;
      unlockPageScroll();
    }
  };

  const onPageHide = () => {
    cleanup();
  };

  dialog.addEventListener("close", () => {
    // Drop the page-unload listener too: it closes over the dialog state, so
    // leaving it registered would keep the whole map tree alive after close.
    window.removeEventListener("pagehide", onPageHide);
    cleanup();
    cleanupResize();
    dialog.remove();
  });

  // Safety net: if the dialog is torn down without firing "close" (a body swap
  // or an extension reload), the poll/clock/countdown must not keep running.
  window.addEventListener("pagehide", onPageHide, { once: true });

  /** Stops the dialog's timers once its DOM is gone. */
  const stopIfDetached = (): boolean => {
    if (dialog.isConnected) return false;
    cleanup();
    return true;
  };

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Escape closes the dialog natively; use the first press to dismiss an open
  // popover so the map does not disappear under the user.
  dialog.addEventListener("cancel", (e) => {
    if (!anyPopoverOpen(shadow)) return;
    closeAllPopovers(shadow);
    e.preventDefault();
  });

  shadow.addEventListener("click", (e) => {
    const path = e.composedPath();
    const campusMenu = shadow.getElementById(
      "campus-menu",
    ) as HTMLElement | null;
    const campusTrigger = shadow.getElementById(
      "campus-trigger",
    ) as HTMLElement | null;
    const settingsPanel = shadow.getElementById("settings-panel") as HTMLElement | null;
    const settingsBtn = shadow.getElementById(
      "settings-btn",
    ) as HTMLElement | null;
    const legendMenu = shadow.getElementById(
      "legend-menu",
    ) as HTMLElement | null;
    const legendBtn = shadow.getElementById(
      "legend-btn",
    ) as HTMLElement | null;

    /** Shows/hides a popover and keeps its trigger's aria-expanded honest. */
    const setMenuOpen = (
      menu: HTMLElement | null,
      trigger: HTMLElement | null,
      open: boolean,
    ) => {
      if (menu) menu.style.display = open ? "block" : "none";
      trigger?.setAttribute("aria-expanded", open ? "true" : "false");
    };
    const closeCampusMenu = () => setMenuOpen(campusMenu, campusTrigger, false);
    const closeSettingsMenu = () =>
      setMenuOpen(settingsPanel, settingsBtn, false);

    if (legendBtn && path.includes(legendBtn)) {
      if (legendMenu) {
        const willOpen = !isPopoverOpen(legendMenu);
        legendMenu.style.display = willOpen ? "block" : "none";
        legendBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        // No tooltip while the panel is open: it would sit on top of it.
        if (willOpen) legendBtn.removeAttribute("data-tip");
        else legendBtn.setAttribute("data-tip", "What the markers mean");
      }
      closeSettingsMenu();
      closeCampusMenu();
      return;
    }

    const campusOption = path.find(
      (el) => el instanceof HTMLElement && el.hasAttribute("data-campus-id"),
    ) as HTMLElement | undefined;
    if (campusOption && campusOption.dataset.campusId) {
      closeCampusMenu();
      closeSettingsMenu();
      closeLegendMenu(state);
      loadCampus(state, campusOption.dataset.campusId, abortController.signal);
      return;
    }
    if (campusTrigger && path.includes(campusTrigger)) {
      const willOpen = !isPopoverOpen(campusMenu);
      setMenuOpen(campusMenu, campusTrigger, willOpen);
      closeSettingsMenu();
      closeLegendMenu(state);
      return;
    }
    if (settingsBtn && path.includes(settingsBtn)) {
      const willOpen = !isPopoverOpen(settingsPanel);
      setMenuOpen(settingsPanel, settingsBtn, willOpen);
      if (willOpen && settingsPanel) positionMenu(settingsPanel, settingsBtn);
      closeCampusMenu();
      closeLegendMenu(state);
      return;
    }

    const tourBtn = shadow.getElementById("map-tour-btn");
    if (tourBtn && path.includes(tourBtn)) {
      closeSettingsMenu();
      closeLegendMenu(state);
      void startClusterDialogTour(state);
      return;
    }
    const reportBtn = path.find(
      (el) => el instanceof HTMLElement && el.id === "report-btn",
    );
    if (reportBtn) {
      closeLegendMenu(state);
      setReportMode(state, !state.reportMode);
      return;
    }
    if (legendMenu && isPopoverOpen(legendMenu) && !path.includes(legendMenu)) {
      closeLegendMenu(state);
    }
    if (campusMenu && isPopoverOpen(campusMenu) && !path.includes(campusMenu)) {
      closeCampusMenu();
    }
    if (
      settingsPanel &&
      isPopoverOpen(settingsPanel) &&
      !path.includes(settingsPanel)
    ) {
      closeSettingsMenu();
    }
    const btn = path.find(
      (el) => el instanceof HTMLElement && el.hasAttribute("data-cluster-id"),
    ) as HTMLElement | undefined;
    if (btn) {
      const id = btn.dataset.clusterId;
      const cluster = state.clusters.find((c) => c.id === id);
      if (cluster) loadCluster(state, cluster, abortController.signal);
      closeSettingsMenu();
      const dd = btn.closest<HTMLDetailsElement>("details.dropdown");
      if (dd) dd.open = false;
      return;
    }
    const planZone = path
      .map((el) => (el instanceof Element ? el.closest("[data-cluster]") : null))
      .find((el): el is Element => el !== null);
    if (planZone) {
      const cluster = findClusterForPlanZone(
        state,
        planZone.getAttribute("data-cluster") ?? "",
      );
      if (cluster) loadCluster(state, cluster, abortController.signal);
      return;
    }
    const markersBtn = path.find(
      (el) => el instanceof HTMLElement && el.id === "markers-btn",
    );
    if (markersBtn) {
      state.showMarkers = !state.showMarkers;
      chrome.storage.local.set({ CLUSTERS_SHOW_MARKERS: state.showMarkers });
      const mBtn = shadow.getElementById("markers-btn");
      if (mBtn) {
        mBtn.classList.toggle("btn-accent", state.showMarkers);
        mBtn.classList.toggle("btn-ghost", !state.showMarkers);
        mBtn.style.borderColor = state.showMarkers ? "var(--color-accent)" : "";
        mBtn.setAttribute("aria-pressed", state.showMarkers ? "true" : "false");
        const stateEl = mBtn.lastElementChild as HTMLElement | null;
        if (stateEl) {
          stateEl.textContent = state.showMarkers ? "ON" : "OFF";
          stateEl.classList.toggle("badge-accent", state.showMarkers);
          stateEl.classList.toggle("badge-ghost", !state.showMarkers);
        }
      }
      const mapEl = shadow.getElementById("map-area");
      if (mapEl) {
        mapEl.querySelectorAll<SVGElement>(".custom-screen").forEach((el) => {
          el.style.display = state.showMarkers ? "" : "none";
        });
      }
      return;
    }
    const zoomIn = path.find(
      (el) => el instanceof HTMLElement && el.id === "zoom-in",
    );
    if (zoomIn) {
      state.zoomLevel = Math.min(3.0, state.zoomLevel + 0.1);
      updateZoom(state);
      return;
    }
    const zoomOut = path.find(
      (el) => el instanceof HTMLElement && el.id === "zoom-out",
    );
    if (zoomOut) {
      state.zoomLevel = Math.max(0.3, state.zoomLevel - 0.1);
      updateZoom(state);
      return;
    }
    const zoomReset = path.find(
      (el) => el instanceof HTMLElement && el.id === "zoom-reset",
    );
    if (zoomReset) {
      state.zoomLevel = state.defaultZoomLevel;
      updateZoom(state);
      return;
    }
    const sortName = path.find(
      (el) => el instanceof HTMLElement && el.id === "sort-name",
    );
    if (sortName) {
      toggleActiveSort(state, "name");
      return;
    }
    const sortSince = path.find(
      (el) => el instanceof HTMLElement && el.id === "sort-since",
    );
    if (sortSince) {
      toggleActiveSort(state, "since");
      return;
    }
    const filterBtn = path.find(
      (el) => el instanceof HTMLElement && el.dataset.activeFilter,
    ) as HTMLElement | undefined;
    if (filterBtn?.dataset.activeFilter) {
      setActiveFilter(state, filterBtn.dataset.activeFilter as ActiveFilter);
      return;
    }
    const maximizeBtn = path.find(
      (el) => el instanceof HTMLElement && el.id === "maximize-btn",
    ) as HTMLElement | undefined;
    if (maximizeBtn) {
      isMaximized = !isMaximized;
      if (isMaximized) {
        dialog.dataset.prevWidth = dialog.style.width;
        dialog.dataset.prevHeight = dialog.style.height;
        dialog.dataset.prevMargin = dialog.style.margin;
        dialog.style.width = "calc(100dvw - 2rem)";
        dialog.style.height = "calc(100dvh - 2rem)";
        dialog.style.margin = "1rem auto";
      } else {
        dialog.style.width = dialog.dataset.prevWidth || "";
        dialog.style.height = dialog.dataset.prevHeight || "";
        dialog.style.margin = dialog.dataset.prevMargin || "";
      }
      maximizeBtn.dataset.tip = isMaximized ? "Restore size" : "Maximize";
      applyMaximizeIcon(isMaximized);
      return;
    }
    const closeBtn = path.find(
      (el) => el instanceof HTMLElement && el.id === "close-btn",
    );
    if (closeBtn) dialog.close();
    const inDropdown = path.some(
      (el) =>
        el instanceof HTMLElement &&
        el.tagName === "DETAILS" &&
        el.classList.contains("dropdown"),
    );
    const openDetails = shadow.querySelector<HTMLDetailsElement>(
      "details.dropdown[open]",
    );
    if (openDetails && !inDropdown) openDetails.open = false;
  });

  shadow.addEventListener("keydown", (e) => {
    const key = (e as KeyboardEvent).key;
    // Escape peels off the open popover before the native dialog closes.
    if (key === "Escape") {
      if (anyPopoverOpen(shadow)) {
        closeAllPopovers(shadow);
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (key !== "Enter" && key !== " ") return;
    if (!(e.target instanceof Element)) return;
    const zone = e.target.closest("[data-cluster]");
    if (!zone) return;
    const cluster = findClusterForPlanZone(
      state,
      zone.getAttribute("data-cluster") ?? "",
    );
    if (!cluster) return;
    e.preventDefault();
    loadCluster(state, cluster, abortController.signal);
  });

  shadow.addEventListener("change", (e) => {
    const select = (e.target as HTMLElement).closest(
      "#default-cluster-select",
    ) as HTMLSelectElement | null;
    if (select) {
      chrome.storage.local.set({ CLUSTERS_DEFAULT_ID: select.value });
    }
  });

  rerender(state);
  updateDefaultSelect(state);
  updateCampusTime(state);
  {
    const mapArea = shadow.getElementById("map-area");
    if (mapArea) {
      const spinnerContainer = document.createElement("div");
      spinnerContainer.className = "flex items-center justify-center p-12";
      const spinner = document.createElement("span");
      spinner.className = "loading loading-spinner loading-lg";
      spinnerContainer.appendChild(spinner);
      mapArea.replaceChildren(spinnerContainer);
    }
  }
  document.body.appendChild(dialog);
  // Modal dialogs still let the wheel chain to the page behind them.
  lockPageScroll();
  scrollLocked = true;
  dialog.showModal();
  void maybeStartClusterDialogTour(state, { seatId: opts?.seatId });
  await Promise.all([
    ensureClusterData(
      state,
      activeCluster,
      activeCampusId,
      abortController.signal,
    ),
    loadOccupancy(state, abortController.signal),
  ]);
  if (abortController.signal.aborted) return;
  if (targetSeat) {
    await loadCluster(state, activeCluster, abortController.signal);
    if (abortController.signal.aborted) return;
    flashSeat(state, targetSeat);
  } else {
    loadCluster(state, activeCluster, abortController.signal);
  }
  // Re-checks the open map's SVG (a 304 via the worker's ETag while unchanged)
  // and redraws it only when the map actually changed.
  const revalidateActiveMap = async () => {
    const cluster = state.activeCluster;
    if (!cluster?.svg || cluster.id === "active") return;
    const key = keyOf(state.activeCampusId, cluster.id);
    const version = state.mapVersions.get(key) ?? 0;
    await ensureClusterData(
      state,
      cluster,
      state.activeCampusId,
      abortController.signal,
    );
    if (abortController.signal.aborted) return;
    if ((state.mapVersions.get(key) ?? 0) === version) return;
    await loadCluster(state, cluster, abortController.signal);
  };

  state.timers.poll = setInterval(() => {
    if (stopIfDetached()) return;
    if (document.hidden) return;
    loadOccupancy(state, abortController.signal);
    void revalidateActiveMap();
  }, 60_000);
  state.timers.clock = setInterval(() => {
    if (stopIfDetached()) return;
    if (document.hidden) return;
    updateCampusTime(state);
  }, 30_000);
  whenIdle(() => {
    void (async () => {
      const rest = state.clusters.filter(
        (c) => c.id !== state.activeCluster.id && c.svg,
      );
      for (const c of rest) {
        if (abortController.signal.aborted) return;
        await ensureClusterData(
          state,
          c,
          activeCampusId,
          abortController.signal,
        );
      }
      if (!abortController.signal.aborted) reapplyOccupancy(state);
    })();
  });
  const mapAreaEl = shadow.getElementById("map-area");
  if (mapAreaEl) {
    let resizeScheduled = false;
    resizeObserver = new ResizeObserver(() => {
      if (resizeScheduled) return;
      resizeScheduled = true;
      requestAnimationFrame(() => {
        resizeScheduled = false;
        reapplyOccupancy(state);
      });
    });
    resizeObserver.observe(mapAreaEl);
  }
}
