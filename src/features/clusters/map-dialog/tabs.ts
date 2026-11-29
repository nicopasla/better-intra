import { render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { adoptShadowStyles } from "../../../utils/shadow-styles.ts";
import { clusterLabel, type ClusterInfo, type DialogState } from "./context";
import { renderTemplate } from "./template";
import { normalizeSeatId } from "./seats";
import { noComputerSeatCount } from "./reports";
import { syncReportControls } from "./report-ui";
import CHEVRON_DOWN_SVG from "../../../assets/svg/chevron-down.svg?raw";

const OVERFLOW_TOLERANCE = 1;

function clusterCountLabel(
  state: DialogState,
  clusterId: string,
): string | null {
  const prefix = `${state.activeCampusId}:`;
  if (clusterId === "active") {
    return state.activeUsers.length > 0
      ? String(state.activeUsers.length)
      : null;
  }
  const seats = state.seatPosCache.get(prefix + clusterId);
  if (!seats || seats.size === 0) return null;
  let taken = 0;
  if (state.occupancyCache) {
    for (const host of state.occupancyCache.keys()) {
      if (host.startsWith("wifi-")) continue;
      if (seats.has(normalizeSeatId(host))) taken++;
    }
  }
  const unusable = state.canReport ? noComputerSeatCount(seats.keys()) : 0;
  const total = Math.max(0, seats.size - unusable);
  return `${taken}/${total}`;
}

/** Skip the (forced-layout) probe unless the tabs or their counts changed. */
const MEASURE_THROTTLE = 500;
/** Wait for a resize to settle before re-measuring the tab bar. */
const RESIZE_DEBOUNCE = 150;

const TAB_CLASS = "font-bold text-xs px-4 whitespace-nowrap";

let overflowTimer: ReturnType<typeof setTimeout> | null = null;

function tabsSignature(state: DialogState): string {
  return (
    state.clusters
      .map(
        (c) => `${c.id}:${clusterLabel(c)}:${clusterCountLabel(state, c.id)}`,
      )
      .join("|") + `#${state.activeUsers.length}`
  );
}

/** One tab, shared by the row and the overflow measurement, counts included. */
function tabButton(
  state: DialogState,
  c: ClusterInfo,
  mode: "tab" | "menu",
): HTMLButtonElement {
  const active = c.id === state.activeCluster.id;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className =
    mode === "tab"
      ? `tab ${TAB_CLASS}${active ? " tab-active" : ""}`
      : `whitespace-nowrap${active ? " menu-active" : ""}`;
  btn.dataset.clusterId = c.id;
  btn.dataset.clusterName = clusterLabel(c);
  btn.textContent = clusterLabel(c);
  if (active) btn.setAttribute("aria-current", "page");
  const count = clusterCountLabel(state, c.id);
  if (count) {
    const num = document.createElement("span");
    num.className = "tab-count";
    num.textContent = count;
    btn.appendChild(num);
  }
  return btn;
}

function measureTabsOverflow(state: DialogState): boolean {
  const host = state.shadow.querySelector<HTMLElement>(".clusters-tabs-host");
  if (!host || host.clientWidth === 0 || state.clusters.length === 0)
    return false;
  // On screen: the real tab row already knows whether it overflows.
  const tabs = host.querySelector<HTMLElement>(".tabs-scroll");
  if (tabs) return tabs.scrollWidth - tabs.clientWidth > OVERFLOW_TOLERANCE;
  // Collapsed to the dropdown: lay the same buttons out off-screen to learn
  // whether they fit again.
  const probe = document.createElement("div");
  probe.className = "tabs tabs-border border-accent";
  probe.style.cssText =
    "position:absolute;top:0;left:-9999px;visibility:hidden;display:flex;width:max-content;";
  for (const c of state.clusters) probe.appendChild(tabButton(state, c, "tab"));
  host.appendChild(probe);
  const contentWidth = probe.scrollWidth;
  probe.remove();
  return contentWidth - host.clientWidth > OVERFLOW_TOLERANCE;
}

export function renderTabsRegion(state: DialogState) {
  const host = state.shadow.querySelector<HTMLElement>(".clusters-tabs-host");
  if (!host) return;
  const { clusters, activeCluster, tabsState } = state;
  host.replaceChildren();
  if (!tabsState.overflowing) {
    const tabs = document.createElement("div");
    tabs.className = "tabs tabs-border border-accent tabs-scroll";
    tabs.style.cssText = "flex:1 1 auto;min-width:0;";
    for (const c of clusters) tabs.appendChild(tabButton(state, c, "tab"));
    host.appendChild(tabs);
    return;
  }
  const details = document.createElement("details");
  details.className = "dropdown dropdown-end";
  const summary = document.createElement("summary");
  summary.className =
    "clusters-nav-summary btn btn-sm btn-ghost gap-1.5 list-none";
  summary.dataset.tip = "Select cluster";
  summary.dataset.tipSize = "14px";
  const label = document.createElement("span");
  label.className =
    "clusters-nav-summary-label text-xs font-semibold uppercase tracking-wide whitespace-nowrap";
  label.textContent = clusterLabel(activeCluster);
  const chevron = document.createElement("span");
  chevron.className =
    "clusters-nav-chevron size-3 flex-shrink-0 flex items-center justify-center";
  render(
    unsafeHTML(CHEVRON_DOWN_SVG.replace("<svg", '<svg width="12" height="12"')),
    chevron,
  );
  summary.appendChild(label);
  summary.appendChild(chevron);
  const list = document.createElement("ul");
  list.className =
    "menu menu-sm dropdown-content z-50 mt-2 max-h-72 overflow-auto rounded-box bg-base-100 p-1 shadow-xl";
  list.style.cssText = "width:max-content;min-width:13rem;max-width:16rem;";
  for (const c of clusters) {
    const li = document.createElement("li");
    li.appendChild(tabButton(state, c, "menu"));
    list.appendChild(li);
  }
  details.appendChild(summary);
  details.appendChild(list);
  host.appendChild(details);
}

export function wireTabs(state: DialogState) {
  const { shadow, tabsState } = state;
  const host = shadow.querySelector<HTMLElement>(".clusters-tabs-host");
  if (!host || tabsState.wired.has(host)) return;
  tabsState.wired.add(host);
  if (tabsState.resizeObserver) {
    tabsState.resizeObserver.disconnect();
    tabsState.resizeObserver = null;
  }
  tabsState.resizeObserver = new ResizeObserver(() => {
    if (overflowTimer) clearTimeout(overflowTimer);
    overflowTimer = setTimeout(() => {
      overflowTimer = null;
      updateTabsOverflow(state, true);
    }, RESIZE_DEBOUNCE);
  });
  tabsState.resizeObserver.observe(host);
}

export function updateTabsOverflow(state: DialogState, force = false) {
  const { tabsState } = state;
  if (!force) {
    if (performance.now() - tabsState.measuredAt < MEASURE_THROTTLE) return;
    const signature = tabsSignature(state);
    if (signature === tabsState.signature) return;
    tabsState.signature = signature;
  }
  requestAnimationFrame(() => {
    const host = state.shadow.querySelector<HTMLElement>(".clusters-tabs-host");
    if (!host) return;
    tabsState.measuredAt = performance.now();
    tabsState.measuredWidth = host.clientWidth;
    tabsState.signature = tabsSignature(state);
    const overflowing = measureTabsOverflow(state);
    if (overflowing === tabsState.overflowing) return;
    tabsState.overflowing = overflowing;
    renderTabsRegion(state);
  });
}

export function rerender(state: DialogState) {
  render(renderTemplate(state), state.shadow);
  adoptShadowStyles(state.shadow);
  wireTabs(state);
  renderTabsRegion(state);
  updateTabsOverflow(state);
  syncReportControls(state);
}
