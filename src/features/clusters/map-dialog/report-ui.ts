import type { DialogState } from "./context";
import { PLAN_CLUSTER_ID } from "./plan";
import { SEAT_REPORT_CAMPUS } from "./reports";

/** Puts the legend button and its panel back to the closed state. */
export function closeLegendMenu(state: DialogState): void {
  const menu = state.shadow.getElementById(
    "legend-menu",
  ) as HTMLElement | null;
  if (menu) menu.style.display = "none";
  const btn = state.shadow.getElementById(
    "legend-btn",
  ) as HTMLButtonElement | null;
  btn?.setAttribute("aria-expanded", "false");
  btn?.setAttribute("data-tip", "What the markers mean");
}

/** Shows/hides the report and legend controls for the current tab, campus and session. */
export function syncReportControls(state: DialogState): void {
  const show =
    state.canReport &&
    state.activeCluster.id !== "active" &&
    state.activeCluster.id !== PLAN_CLUSTER_ID;
  // The marker legend only describes the Belgium maps, and there are no seat
  // markers on the online list or the floor plan.
  const showLegend =
    state.activeCampusId === SEAT_REPORT_CAMPUS &&
    state.activeCluster.id !== "active" &&
    state.activeCluster.id !== PLAN_CLUSTER_ID;
  const legendBtn = state.shadow.getElementById(
    "legend-btn",
  ) as HTMLButtonElement | null;
  if (legendBtn) legendBtn.style.display = showLegend ? "" : "none";
  if (!showLegend) closeLegendMenu(state);
  const btn = state.shadow.getElementById(
    "report-btn",
  ) as HTMLButtonElement | null;
  if (btn) {
    btn.style.display = show ? "" : "none";
    btn.classList.toggle("btn-primary", state.reportMode);
    btn.classList.toggle("btn-warning", !state.reportMode);
    btn.setAttribute("aria-pressed", state.reportMode ? "true" : "false");
    btn.dataset.tip = state.reportMode
      ? "Tap a seat to report"
      : "Report a computer issue";
  }
  const label = state.shadow.getElementById(
    "report-btn-label",
  ) as HTMLElement | null;
  if (label) label.textContent = state.reportMode ? "Cancel" : "Report";
  const hint = state.shadow.getElementById("report-hint") as HTMLElement | null;
  if (hint) hint.style.display = show && state.reportMode ? "" : "none";
  applyReportModeToHotspots(state);
}

/** Arms/disarms the map so the next seat tap opens the report sheet. */
export function setReportMode(state: DialogState, on: boolean): void {
  state.reportMode = on;
  syncReportControls(state);
}

export function applyReportModeToHotspots(state: DialogState): void {
  const container = state.overlay?.container;
  if (!container) return;
  container.classList.toggle("report-mode", state.reportMode);
  for (const el of container.querySelectorAll<HTMLElement>(".seat-hotspot")) {
    el.classList.toggle("report-mode", state.reportMode);
  }
}
