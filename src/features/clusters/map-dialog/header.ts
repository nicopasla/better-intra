import type { DialogState } from "./context";
import {
  clusterLabel,
  clusterSelectOptions,
  isOwnCampus,
} from "./context";
import { formatCampusClock } from "./helpers";
import { renderTabsRegion, updateTabsOverflow, wireTabs } from "./tabs";

export function rebuildHeader(state: DialogState) {
  const { shadow } = state;
  renderTabsRegion(state);
  const defSel = shadow.getElementById(
    "default-cluster-select",
  ) as HTMLSelectElement | null;
  if (defSel) {
    const options = clusterSelectOptions(state);
    // Same fallback as the template: the stored default may not exist here.
    const selected = options.some((c) => c.id === state.defaultId)
      ? state.defaultId
      : state.activeCluster.id;
    defSel.replaceChildren(
      ...options.map((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = clusterLabel(c);
        opt.selected = c.id === selected;
        return opt;
      }),
    );
  }
  wireTabs(state);
  updateTabsOverflow(state);
}

export function updateDefaultSelect(state: DialogState) {
  const row = state.shadow.getElementById(
    "default-cluster-row",
  ) as HTMLElement | null;
  if (!row) return;
  row.style.display = isOwnCampus(state) ? "" : "none";
}

export function updateCampusTime(state: DialogState) {
  const el = state.shadow.getElementById("campus-time");
  if (!el) return;
  // The Active tab is campus-wide, so the campus clock only belongs to rooms.
  if (state.activeCluster.id === "active") {
    el.style.display = "none";
    return;
  }
  const tz = state.campusOptions.find(
    (o) => o.id === state.activeCampusId,
  )?.timezone;
  if (!tz) {
    el.style.display = "none";
    return;
  }
  const text = state.shadow.getElementById("campus-time-text");
  if (text) text.textContent = formatCampusClock(tz);
  el.style.display = "flex";
}
