import { render } from "lit-html";
import { getConfig } from "../../../config.ts";
import { clearAuthFailed, loginWith42 } from "../../account/account.ts";
import {
  TOOLTIP_SHOW_DELAY,
  hideFloatingTooltip,
  showFloatingTooltip,
} from "../../../utils/tooltip.ts";
import { makeResizable } from "../../../utils/resizable-dialog.ts";
import {
  lockPageScroll,
  unlockPageScroll,
} from "../../../utils/modal-scroll-lock.ts";
import { adoptShadowStyles } from "../../../utils/shadow-styles.ts";
import { getEffectiveTheme } from "../theme/theme-manager.ts";
import {
  INITIAL_VISIBLE_COUNT,
  WINDOW_STEP,
  fetchStudentsPage,
  fetchFutureStudents,
  poolIntakes,
  sortEntries,
} from "./data.ts";
import {
  renderStudentsDialogTemplate,
  StudentsTemplateHandlers,
  StudentsTemplateState,
} from "./template.ts";
import type {
  FilterKey,
  SortField,
  SortDir,
  StudentEntry,
  StudentsFilter,
  StudentsFilterOptions,
  StudentsTab,
  StudentsView,
} from "./data.ts";

let studentsOpening: Promise<void> | null = null;

export function openStudentsDialog(): Promise<void> {
  if (document.getElementById("students-dialog")) return Promise.resolve();
  if (studentsOpening) return studentsOpening;
  studentsOpening = openStudentsDialogImpl().finally(() => {
    studentsOpening = null;
  });
  return studentsOpening;
}

async function openStudentsDialogImpl() {
  const campusId = await getConfig("CLUSTERS_CAMPUS");
  if (campusId !== "12") return;
  if (document.getElementById("students-dialog")) return;

  const now = new Date();
  const currentYear = now.getFullYear();

  const presetKey = (await getConfig("PROFILE_THEME_PRESET")) || "dark";
  const effectiveTheme = await getEffectiveTheme();
  const currentTheme =
    presetKey !== "dark" && presetKey !== "light" ? presetKey : effectiveTheme;
  const isLight = effectiveTheme === "light";

  let tab: StudentsTab = "students";
  let view: StudentsView = "grid";
  let sortField: SortField = "name";
  let nameDir: SortDir = "asc";
  let dateDir: SortDir = "desc";
  let filter: StudentsFilter = "none";
  let poolIntake: { month: number; year: number } | null = null;
  let poolYear: number | null = null;

  const toggleFilter = (key: FilterKey) => {
    filter = filter === key ? "none" : key;
    visibleCount = INITIAL_VISIBLE_COUNT;
    if (tab === "students") {
      void loadStudentsPage(true);
      return;
    }
    rerender();
  };

  const savedView = (await chrome.storage.local.get("STUDENTS_VIEW")) as {
    STUDENTS_VIEW?: "grid" | "list";
  };
  if (
    savedView.STUDENTS_VIEW === "grid" ||
    savedView.STUDENTS_VIEW === "list"
  ) {
    view = savedView.STUDENTS_VIEW;
  }

  const setView = (v: StudentsView) => {
    if (view === v) return;
    view = v;
    chrome.storage.local.set({ STUDENTS_VIEW: view });
    rerender();
  };

  const savedSort = (await chrome.storage.local.get("STUDENTS_SORT")) as {
    STUDENTS_SORT?: { field?: SortField; nameDir?: SortDir; dateDir?: SortDir };
  };
  const savedSortData = savedSort.STUDENTS_SORT;
  if (savedSortData) {
    if (savedSortData.field === "name" || savedSortData.field === "date")
      sortField = savedSortData.field;
    if (savedSortData.nameDir === "asc" || savedSortData.nameDir === "desc")
      nameDir = savedSortData.nameDir;
    if (savedSortData.dateDir === "asc" || savedSortData.dateDir === "desc")
      dateDir = savedSortData.dateDir;
  }

  const persistSort = () => {
    chrome.storage.local.set({
      STUDENTS_SORT: { field: sortField, nameDir, dateDir },
    });
  };

  const setSort = (field: SortField) => {
    if (sortField === field) {
      if (field === "name") nameDir = nameDir === "asc" ? "desc" : "asc";
      else dateDir = dateDir === "desc" ? "asc" : "desc";
    } else {
      sortField = field;
    }
    persistSort();
    if (tab === "students") {
      void loadStudentsPage(true);
      return;
    }
    entries = sortEntries(entries, tab, sortField, nameDir, dateDir);
    rerender();
  };

  let entries: StudentEntry[] = [];
  let loading = true;
  let loadingMore = false;
  let lastFetched = 0;
  let query = "";
  let authError = false;
  let visibleCount = INITIAL_VISIBLE_COUNT;
  let baseTotal = 0;
  let filteredTotal = 0;
  let activeCount = 0;
  let filterOptions: StudentsFilterOptions | null = null;
  let searchTimeout: number | null = null;
  let sentinelObserver: IntersectionObserver | null = null;
  let isMaximized = false;
  let disposed = false;
  let requestSeq = 0;
  let resetInFlight = false;
  let stale = false;
  let refreshing = false;
  let refreshError = false;
  let loadMoreError = false;
  /** The worker is still filling the cache; rows are a partial snapshot. */
  let partial = false;

  let activeController: AbortController | null = null;
  let pollTimer: number | null = null;
  let pollController: AbortController | null = null;
  let pollGeneration = 0;
  let pollDelay = 2000;
  let pollFailures = 0;

  const stopPollTimer = () => {
    if (pollTimer !== null) {
      window.clearTimeout(pollTimer);
      pollTimer = null;
    }
  };

  const cancelPoll = () => {
    stopPollTimer();
    pollController?.abort();
    pollController = null;
  };

  const bumpPollGeneration = () => {
    pollGeneration++;
    pollDelay = 2000;
    pollFailures = 0;
    cancelPoll();
  };

  const scheduleRefreshPoll = (generation = pollGeneration) => {
    if (disposed || pollTimer !== null) return;
    pollTimer = window.setTimeout(() => {
      pollTimer = null;
      void pollBackgroundRefresh(generation);
    }, pollDelay);
  };

  const pollBackgroundRefresh = async (generation: number): Promise<void> => {
    if (disposed || generation !== pollGeneration) return;
    if (document.hidden) {
      pollDelay = 5000;
      scheduleRefreshPoll(generation);
      return;
    }
    if (loading || resetInFlight || loadingMore) {
      scheduleRefreshPoll(generation);
      return;
    }

    pollController?.abort();
    const controller = new AbortController();
    pollController = controller;
    const limit = Math.min(
      100,
      Math.max(INITIAL_VISIBLE_COUNT, entries.length || INITIAL_VISIBLE_COUNT),
    );
    const res = await fetchStudentsPage(
      {
        offset: 0,
        limit,
        sort: sortField,
        dir: sortField === "name" ? nameDir : dateDir,
        filter,
        poolIntake,
        poolYear,
        query,
      },
      { signal: controller.signal },
    );
    if (disposed || generation !== pollGeneration || controller.signal.aborted)
      return;
    if (pollController === controller) pollController = null;
    if (loading || resetInFlight || loadingMore || entries.length > limit) {
      scheduleRefreshPoll(generation);
      return;
    }

    if (res?.unauthorized) {
      entries = [];
      lastFetched = 0;
      authError = true;
      baseTotal = 0;
      filteredTotal = 0;
      activeCount = 0;
      stale = false;
      refreshing = false;
      refreshError = false;
      partial = false;
      rerender();
      return;
    }
    if (!res?.data) {
      pollFailures++;
      if (pollFailures >= 3) {
        refreshing = false;
        refreshError = true;
        stale = entries.length > 0;
        rerender();
        return;
      }
      pollDelay = Math.min(5000, pollDelay + 1000);
      scheduleRefreshPoll(generation);
      return;
    }

    const page = res.data;
    entries = page.data ?? [];
    baseTotal = page.total ?? entries.length;
    filteredTotal = page.filtered ?? entries.length;
    activeCount = page.active ?? 0;
    if (page.options) filterOptions = page.options;
    lastFetched = page.cached_at || 0;
    stale = Boolean(page.stale);
    refreshing = Boolean(page.refreshing);
    refreshError = Boolean(page.refresh_failed);
    partial = Boolean(page.partial);
    loadMoreError = false;
    pollFailures = 0;
    if (refreshing) {
      pollDelay = Math.min(5000, pollDelay + 1000);
      scheduleRefreshPoll(generation);
    } else {
      pollDelay = 2000;
    }
    rerender();
  };

  const dialog = Object.assign(document.createElement("dialog"), {
    id: "students-dialog",
    className: "bg-transparent backdrop:bg-black/60",
  });
  Object.assign(dialog.style, {
    margin: "auto",
    width: "min(900px, calc(100dvw - 2rem))",
    height: "min(800px, calc(100dvh - 2rem))",
    borderRadius: "1rem",
    overflow: "hidden",
    padding: "0",
    border: "none",
    background: "transparent",
  });

  const wrapper = document.createElement("div");
  wrapper.style.cssText =
    "display:flex;flex-direction:column;height:100%;overflow:hidden;";
  dialog.appendChild(wrapper);

  const shadow = wrapper.attachShadow({ mode: "closed" });

  const cleanupResize = makeResizable(dialog, {
    minWidth: 480,
    minHeight: 360,
    onResizeStart: () => {
      if (isMaximized) {
        isMaximized = false;
        dialog.style.margin = "auto";
        rerender();
      }
    },
  });

  const close = () => {
    disposed = true;
    activeController?.abort();
    activeController = null;
    bumpPollGeneration();
    hideFloatingTooltip();
    if (tooltipShowTimer !== null) window.clearTimeout(tooltipShowTimer);
    if (sentinelObserver) {
      sentinelObserver.disconnect();
      sentinelObserver = null;
    }
    if (searchTimeout !== null) window.clearTimeout(searchTimeout);
    cleanupResize();
    unlockPageScroll();
    dialog.close();
    dialog.remove();
  };

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close();
  });

  let tooltipShowTimer: number | null = null;

  shadow.addEventListener("mouseover", (e) => {
    const tipTarget = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-tip]",
    );
    if (!tipTarget?.dataset.tip) return;
    const tipText = tipTarget.dataset.tip;
    if (tooltipShowTimer !== null) window.clearTimeout(tooltipShowTimer);
    tooltipShowTimer = window.setTimeout(() => {
      tooltipShowTimer = null;
      showFloatingTooltip(tipTarget, tipText, isLight, dialog);
    }, TOOLTIP_SHOW_DELAY);
  });
  shadow.addEventListener("mouseout", (e) => {
    if ((e.target as HTMLElement).closest("[data-tip]")) {
      if (tooltipShowTimer !== null) {
        window.clearTimeout(tooltipShowTimer);
        tooltipShowTimer = null;
      }
      hideFloatingTooltip();
    }
  });

  shadow.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("details.dropdown")) return;
    const dd = shadow.querySelector<HTMLDetailsElement>(
      "details.dropdown[open]",
    );
    if (dd) dd.open = false;
  });

  const loadStudentsPage = async (
    reset: boolean,
    forceRefresh = false,
  ): Promise<void> => {
    if (!reset) {
      if (
        loadingMore ||
        resetInFlight ||
        loadMoreError ||
        entries.length >= filteredTotal
      )
        return;
    }
    if (reset && searchTimeout !== null) {
      window.clearTimeout(searchTimeout);
      searchTimeout = null;
    }
    const requestId = ++requestSeq;
    let controller: AbortController;

    if (reset) {
      bumpPollGeneration();
      activeController?.abort();
      controller = new AbortController();
      activeController = controller;
      resetInFlight = true;
      authError = false;
      loadMoreError = false;
      refreshError = false;
      stale = false;
      refreshing = false;
      partial = false;
      loading = true;
      rerender();
    } else {
      loadingMore = true;
      loadMoreError = false;
      activeController?.abort();
      controller = new AbortController();
      activeController = controller;
      rerender();
    }

    const res = await fetchStudentsPage(
      {
        offset: reset ? 0 : entries.length,
        limit: INITIAL_VISIBLE_COUNT,
        sort: sortField,
        dir: sortField === "name" ? nameDir : dateDir,
        filter,
        poolIntake,
        poolYear,
        query,
      },
      { signal: controller.signal, forceRefresh },
    );
    if (disposed || requestId !== requestSeq) return;
    if (activeController === controller) activeController = null;

    loading = false;
    loadingMore = false;
    resetInFlight = false;

    if (res?.unauthorized) {
      entries = [];
      lastFetched = 0;
      authError = true;
      baseTotal = 0;
      filteredTotal = 0;
      activeCount = 0;
      stale = false;
      refreshing = false;
      refreshError = false;
      partial = false;
      loadMoreError = false;
    } else if (res?.data) {
      const page = res.data;
      const rows = page.data || [];
      entries = reset ? rows : [...entries, ...rows];
      baseTotal = page.total ?? entries.length;
      filteredTotal = page.filtered ?? entries.length;
      activeCount = page.active ?? 0;
      if (page.options) filterOptions = page.options;
      lastFetched = page.cached_at || 0;
      stale = Boolean(page.stale);
      refreshing = Boolean(page.refreshing);
      refreshError = Boolean(page.refresh_failed);
      partial = Boolean(page.partial);
      loadMoreError = false;
      if (reset) visibleCount = INITIAL_VISIBLE_COUNT;
      if (refreshing) scheduleRefreshPoll();
    } else if (reset) {
      entries = [];
      lastFetched = 0;
      baseTotal = 0;
      filteredTotal = 0;
      activeCount = 0;
      filterOptions = null;
      stale = false;
      refreshing = false;
      refreshError = true;
      partial = false;
      loadMoreError = false;
    } else {
      loadMoreError = true;
    }

    rerender();
  };

  const load = async () => {
    if (tab === "students") {
      await loadStudentsPage(true);
      return;
    }
    const requestId = ++requestSeq;
    resetInFlight = false;
    loading = true;
    authError = false;
    rerender();
    const res = await fetchFutureStudents();
    if (disposed || requestId !== requestSeq) return;
    if (res?.unauthorized) {
      entries = [];
      lastFetched = 0;
      authError = true;
    } else if (res?.data) {
      entries = sortEntries(
        res.data.data || [],
        tab,
        sortField,
        nameDir,
        dateDir,
      );
      lastFetched = res.data.cached_at || 0;
      visibleCount = INITIAL_VISIBLE_COUNT;
    } else {
      entries = [];
      lastFetched = 0;
    }
    loading = false;
    rerender();
  };

  const openRow = (login: string) => {
    window.open(`https://profile.intra.42.fr/users/${login}`, "_blank");
  };

  const handlers: StudentsTemplateHandlers = {
    onSetView: setView,
    onSetSort: setSort,
    onToggleFilter: toggleFilter,
    onClose: close,
    onToggleMaximize: () => {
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
      rerender();
    },
    onSearchInput: (value) => {
      query = value;
      visibleCount = INITIAL_VISIBLE_COUNT;
      if (searchTimeout !== null) window.clearTimeout(searchTimeout);
      requestSeq++;
      activeController?.abort();
      activeController = null;
      bumpPollGeneration();
      if (tab === "students") {
        loading = true;
        resetInFlight = true;
        authError = false;
        loadMoreError = false;
        refreshError = false;
        stale = false;
        refreshing = false;
        partial = false;
        rerender();
      }
      searchTimeout = window.setTimeout(() => {
        searchTimeout = null;
        if (tab === "students") {
          void loadStudentsPage(true);
          return;
        }
        rerender();
      }, 150);
    },
    onLoadMore: () => {
      if (tab === "students" && !loadMoreError) void loadStudentsPage(false);
    },
    onRetryLoadMore: () => {
      loadMoreError = false;
      void loadStudentsPage(false);
    },
    onRetry: () => {
      void loadStudentsPage(true, true);
    },
    onPoolIntake: (value) => {
      const intakes =
        tab === "students"
          ? (filterOptions?.intakes ?? [])
          : poolIntakes(entries, currentYear);
      poolIntake = value === 0 ? null : (intakes[value - 1] ?? null);
      poolYear = null;
      visibleCount = INITIAL_VISIBLE_COUNT;
      if (tab === "students") {
        void loadStudentsPage(true);
        return;
      }
      rerender();
    },
    onPoolYear: (value) => {
      poolYear = value === 0 ? null : value;
      poolIntake = null;
      visibleCount = INITIAL_VISIBLE_COUNT;
      if (tab === "students") {
        void loadStudentsPage(true);
        return;
      }
      rerender();
    },
    onClearFilters: () => {
      filter = "none";
      poolIntake = null;
      poolYear = null;
      visibleCount = INITIAL_VISIBLE_COUNT;
      if (tab === "students") {
        void loadStudentsPage(true);
        return;
      }
      rerender();
    },
    onRowClick: openRow,
    onConnect: () => {
      void loginWith42(async () => {
        await clearAuthFailed();
        window.location.reload();
      });
    },
  };

  const buildState = (): StudentsTemplateState => ({
    currentTheme,
    tab,
    view,
    sortField,
    nameDir,
    dateDir,
    filter,
    poolIntake,
    poolYear,
    entries,
    loading,
    loadingMore,
    lastFetched,
    query,
    authError,
    visibleCount,
    baseTotal,
    filteredTotal,
    activeCount,
    filterOptions,
    currentYear,
    isMaximized,
    stale,
    refreshing,
    refreshError,
    loadMoreError,
    partial,
  });

  const rerender = () => {
    if (disposed) return;
    render(renderStudentsDialogTemplate(buildState(), handlers), shadow);
    adoptShadowStyles(shadow);

    const scrollArea = shadow.querySelector<HTMLElement>(".scroll-area");
    if (scrollArea && !scrollArea.dataset.ftTooltipScroll) {
      scrollArea.dataset.ftTooltipScroll = "1";
      scrollArea.addEventListener("scroll", hideFloatingTooltip, {
        passive: true,
      });
    }

    if (sentinelObserver) {
      sentinelObserver.disconnect();
      sentinelObserver = null;
    }
    const sentinel = shadow.querySelector<HTMLElement>(".sentinel");
    if (sentinel) {
      const root = shadow.querySelector<HTMLElement>(".scroll-area");
      sentinelObserver = new IntersectionObserver(
        (observerEntries) => {
          if (!observerEntries.some((e) => e.isIntersecting)) return;
          if (tab === "students") {
            void loadStudentsPage(false);
            return;
          }
          visibleCount += WINDOW_STEP;
          rerender();
        },
        { root, rootMargin: "400px" },
      );
      sentinelObserver.observe(sentinel);
    }
  };

  rerender();
  document.body.appendChild(dialog);
  lockPageScroll();
  dialog.showModal();
  await load();
}
