import { render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import type { ActiveFilter, DialogState } from "./context";
import {
  activeSortIcon,
  renderActiveList,
  sortActiveUsers,
  type ActiveSortMode,
} from "./render";
import { pickActiveUsers } from "./occupancy";

export function persistActiveSort(state: DialogState) {
  chrome.storage.local.set({
    MAP_ACTIVE_SORT: {
      mode: state.activeSortMode,
      nameDir: state.activeNameDir,
      sinceDir: state.activeSinceDir,
    },
  });
}

/** Paints the pressed state of the sort buttons and the user filter. */
export function updateActiveSortControls(state: DialogState) {
  const { shadow, activeSortMode, activeNameDir, activeSinceDir, activeFilter } =
    state;
  const nameBtn = shadow.getElementById("sort-name");
  const sinceBtn = shadow.getElementById("sort-since");
  if (nameBtn) {
    const icon = nameBtn.querySelector<HTMLElement>(".sort-icon");
    if (icon) {
      render(
        unsafeHTML(
          activeSortIcon("name", activeNameDir).replace(
            "<svg",
            '<svg width="14" height="14"',
          ),
        ),
        icon,
      );
    }
    const on = activeSortMode === "name";
    nameBtn.setAttribute("aria-pressed", on ? "true" : "false");
    nameBtn.classList.toggle("btn-accent", on);
    nameBtn.classList.toggle("btn-ghost", !on);
    nameBtn.dataset.tip = on
      ? activeNameDir === "asc"
        ? "Name A → Z (click to invert)"
        : "Name Z → A (click to invert)"
      : "Sort by login";
  }
  if (sinceBtn) {
    const icon = sinceBtn.querySelector<HTMLElement>(".sort-icon");
    if (icon) {
      render(
        unsafeHTML(
          activeSortIcon("since", activeSinceDir).replace(
            "<svg",
            '<svg width="14" height="14"',
          ),
        ),
        icon,
      );
    }
    const on = activeSortMode === "since";
    sinceBtn.setAttribute("aria-pressed", on ? "true" : "false");
    sinceBtn.classList.toggle("btn-accent", on);
    sinceBtn.classList.toggle("btn-ghost", !on);
    sinceBtn.dataset.tip = on
      ? activeSinceDir === "desc"
        ? "Newest first (click to invert)"
        : "Oldest first (click to invert)"
      : "Sort by connection time";
  }
  for (const btn of shadow.querySelectorAll<HTMLElement>(
    "[data-active-filter]",
  )) {
    const on = btn.dataset.activeFilter === activeFilter;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.classList.add("btn-accent");
    btn.classList.toggle("btn-outline", !on);
  }
}

/** Switches the Active tab between all, seated and Wi-Fi users. */
export function setActiveFilter(state: DialogState, filter: ActiveFilter) {
  if (state.activeFilter === filter) return;
  state.activeFilter = filter;
  chrome.storage.local.set({ MAP_ACTIVE_WIFI: filter === "wifi" });
  state.activeUsers = pickActiveUsers(state);
  if (state.activeCluster.id === "active") {
    renderActiveList(state, state.activeUsers);
  }
  updateActiveSortControls(state);
}

export function toggleActiveSort(state: DialogState, mode: ActiveSortMode) {
  if (state.activeSortMode === mode) {
    if (mode === "name") {
      state.activeNameDir = state.activeNameDir === "asc" ? "desc" : "asc";
    } else {
      state.activeSinceDir = state.activeSinceDir === "desc" ? "asc" : "desc";
    }
  } else {
    state.activeSortMode = mode;
  }
  persistActiveSort(state);
  state.activeUsers = sortActiveUsers(
    state.activeUsers,
    state.activeSortMode,
    state.activeNameDir,
    state.activeSinceDir,
  );
  if (state.activeCluster.id === "active") {
    renderActiveList(state, state.activeUsers);
  }
  updateActiveSortControls(state);
}
