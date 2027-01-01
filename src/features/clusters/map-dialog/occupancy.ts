import {
  POLL_INTERVAL,
  keyOf,
  clusterLabel,
  type DialogState,
} from "./context";
import {
  renderActiveList,
  renderSeatOverlays,
  sortActiveUsers,
  type OccupancyEntry,
} from "./render";
import { normalizeSeatId } from "./seats";
import { applyActivePresence } from "./helpers";
import { applySeatGlow } from "./glow";
import { rebuildHeader } from "./header";
import { updateTabsOverflow } from "./tabs";
import { loadCluster } from "./map-load";
import { blockingSeatCount, loadSeatReports } from "./reports";
import { syncReportControls } from "./report-ui";
import { loadClusterFriends } from "./friends";
import { applyPlanCounts, PLAN_CLUSTER_ID } from "./plan";

/** Connected users for the current Active-tab filter, sorted as configured. */
export function pickActiveUsers(state: DialogState): OccupancyEntry[] {
  const everyone = [...state.seatedUsers, ...state.wifiUsers];
  const base =
    state.activeFilter === "wifi"
      ? state.wifiUsers
      : state.activeFilter === "seats"
        ? state.seatedUsers
        : state.activeFilter === "friends"
          ? everyone.filter((user) => {
              const login = user.login.trim().toLowerCase();
              return Boolean(
                login && login !== state.me && state.friends.has(login),
              );
            })
          : everyone;
  return sortActiveUsers(
    base,
    state.activeSortMode,
    state.activeNameDir,
    state.activeSinceDir,
  );
}

let tourPreview = false;

export function setClustersTourPreview(on: boolean): void {
  tourPreview = on;
}

const TOUR_CATS = [
  "c8u", "5sp", "17l", "bt", "dg6", "d9e", "dm7", "bmd", "e48", "2gq",
  "8of", "cva", "bi2", "uo", "xNuSF5YWY", "6uu", "dra", "OhajKveSR",
  "43v", "ddb", "5ht", "b21", "r5FkDFDre", "d74", "6an", "a96", "77u",
  "9un", "c5d", "m4", "599", "YQtmOXP0_", "MWPRkZh6u", "blj",
];
const TOUR_NAMES = [
  "amelie", "bdurand", "cpetit", "dleroy", "vmoreau", "emartin",
  "jdupont", "lbernard", "mleroy", "npetit", "olivier", "pmoreau",
  "qdupont", "rleroy", "sbernard", "tpetit", "umartin", "vleroy",
  "wpetit", "xmoreau", "ydupont", "zbernard",
];

function tourEntry(
  host: string,
  index: number,
  minutesAgo = 30 + (index % 7) * 10,
): OccupancyEntry {
  const now = Date.now();
  return {
    host,
    login: TOUR_NAMES[index % TOUR_NAMES.length],
    cdn_uri: `https://cdn2.thecatapi.com/images/${TOUR_CATS[index % TOUR_CATS.length]}.jpg`,
    begin_at: new Date(now - minutesAgo * 60_000).toISOString(),
    end_at: null,
  };
}

function tourOccupancy(): Map<string, OccupancyEntry> {
  const map = new Map<string, OccupancyEntry>();
  map.set("fu-c1-p1", tourEntry("fu-c1-p1", 0, 95));
  map.set("wifi-1", tourEntry("wifi-1", 3, 15));
  map.set("wifi-2", tourEntry("wifi-2", 4, 65));
  return map;
}

function fillTourSeats(
  occupancy: Map<string, OccupancyEntry>,
  positions: Map<string, unknown>,
  state: DialogState,
): void {
  const existing = new Set(
    [...occupancy.keys()].map((host) => normalizeSeatId(host)),
  );
  const keys = state.overlay?.geoms.keys() ?? positions.keys();
  let index = 0;
  for (const seatKey of keys) {
    const key = normalizeSeatId(seatKey);
    if (!existing.has(key)) {
      existing.add(key);
      occupancy.set(key, tourEntry(key, index));
    }
    index++;
  }
}

async function fetchOccupancy(
  campusId: string,
  signal?: AbortSignal,
): Promise<Map<string, OccupancyEntry>> {
  if (tourPreview) return tourOccupancy();
  // Only the student's own campus is ever scraped; without a detected campus
  // there is nothing to show.
  if (!campusId) return new Map();
  try {
    const res = await fetch(
      `https://meta.intra.42.fr/campus/${campusId}/clusters.json`,
      {
        credentials: "include",
        signal,
      },
    );
    if (!res.ok) return new Map();
    const data = (await res.json()) as Record<string, OccupancyEntry>;
    const map = new Map<string, OccupancyEntry>();
    for (const [, entry] of Object.entries(data)) {
      if (entry.host && entry.login) {
        map.set(entry.host, entry);
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

export function applyOccupancy(
  state: DialogState,
  occupancy: Map<string, OccupancyEntry>,
) {
  const { shadow, activeCluster, activeCampusId } = state;
  state.wifiUsers = [];
  const workCopy = new Map(occupancy);
  for (const [host, entry] of workCopy) {
    if (host.startsWith("wifi-")) {
      state.wifiUsers.push(entry);
      workCopy.delete(host);
    }
  }
  state.seatedUsers = [...workCopy.values()];
  state.activeUsers = pickActiveUsers(state);
  const activeVisible = state.activeUsers.length > 0;
  let clustersChanged = false;
  const activeChange = applyActivePresence(state.clusters, activeVisible);
  if (activeChange.added || activeChange.removed) {
    state.clusters = activeChange.clusters;
    clustersChanged = true;
  }
  if (clustersChanged) {
    rebuildHeader(state);
    if (activeChange.removed && activeCluster.id === "active") {
      state.activeCluster = state.clusters[0];
      if (state.activeCluster) loadCluster(state, state.activeCluster);
    }
  }
  const positions = state.seatPosCache.get(
    keyOf(activeCampusId, activeCluster.id),
  );
  if (positions && activeCluster.id !== "active") {
    if (tourPreview) fillTourSeats(workCopy, positions, state);
    renderSeatOverlays(state, workCopy);
  }
  if (activeCluster.id === "active") {
    renderActiveList(state, state.activeUsers);
  }
  if (state.flashingSeat) {
    applySeatGlow(state, state.flashingSeat);
  }
  const badge = shadow.getElementById("seat-count-badge");
  if (badge) {
    const blocking =
      state.canReport && positions ? blockingSeatCount(positions.keys()) : 0;
    const total = Math.max(0, (positions?.size ?? 0) - blocking);
    let taken = 0;
    for (const host of workCopy.keys()) {
      if (positions?.has(normalizeSeatId(host))) taken++;
    }
    if (total > 0) {
      const free = total - taken;
      badge.textContent = `${taken} / ${total}`;
      badge.title = `${taken} taken, ${free} free · ${total} usable`;
    } else {
      badge.textContent = `- / -`;
    }
  }
  const clusterCounts = new Map<string, { taken: number; total: number }>();
  const campusPrefix = `${activeCampusId}:`;
  const occupiedSeats = new Set<string>();
  for (const host of workCopy.keys()) occupiedSeats.add(normalizeSeatId(host));
  for (const [key, seats] of state.seatPosCache) {
    if (!key.startsWith(campusPrefix)) continue;
    const clusterId = key.slice(campusPrefix.length);
    let taken = 0;
    for (const host of occupiedSeats) {
      if (seats.has(host)) taken++;
    }
    const blocking = state.canReport ? blockingSeatCount(seats.keys()) : 0;
    const total = Math.max(0, seats.size - blocking);
    clusterCounts.set(clusterId, { taken, total });
  }
  if (activeCluster.id === PLAN_CLUSTER_ID) {
    applyPlanCounts(state, clusterCounts);
  }
  for (const tab of shadow.querySelectorAll<HTMLElement>("[data-cluster-id]")) {
    const id = tab.dataset.clusterId;
    if (!id) continue;
    const cluster = state.clusters.find((c) => c.id === id);
    const name = cluster
      ? clusterLabel(cluster)
      : tab.dataset.clusterName || id.toUpperCase();
    const count =
      id === "active"
        ? state.activeUsers.length > 0
          ? String(state.activeUsers.length)
          : ""
        : (() => {
            const c = clusterCounts.get(id);
            return c && c.total > 0 ? `${c.taken}/${c.total}` : "";
          })();
    // Repeated calls (poll, resize frames) must not rebuild the tab labels:
    // that would relayout the tab bar for nothing.
    const signature = `${name}|${count}`;
    if (tab.dataset.state === signature) continue;
    tab.dataset.state = signature;
    tab.textContent = name;
    if (!count) continue;
    const num = document.createElement("span");
    num.textContent = count;
    num.style.cssText =
      "font-weight:400;opacity:0.55;font-size:11px;margin-left:6px;font-family:var(--font-sans);";
    tab.appendChild(num);
  }
  const clusterSelect = shadow.getElementById(
    "default-cluster-select",
  ) as HTMLSelectElement | null;
  if (clusterSelect) {
    const signature = state.clusters
      .map((c) => `${c.id}:${clusterLabel(c)}`)
      .join("|");
    if (clusterSelect.dataset.state !== signature) {
      clusterSelect.dataset.state = signature;
      for (const opt of clusterSelect.querySelectorAll("option")) {
        const cluster = state.clusters.find((c) => c.id === opt.value);
        if (cluster) opt.textContent = clusterLabel(cluster);
      }
    }
  }
  const allCounts = [...clusterCounts.values()];
  const sumTaken = allCounts.reduce((s, c) => s + c.taken, 0);
  const sumTotal = allCounts.reduce((s, c) => s + c.total, 0);
  const totalsBadge = shadow.getElementById("totals-badge");
  const totalsLabel = shadow.getElementById("totals-label");
  const totalsValue = shadow.getElementById("totals-value");
  if (totalsBadge) {
    if (activeCluster.id === "active") {
      const count = String(state.activeUsers.length);
      if (totalsLabel && totalsLabel.textContent !== "Students online")
        totalsLabel.textContent = "Students online";
      if (totalsValue && totalsValue.textContent !== count)
        totalsValue.textContent = count;
      totalsBadge.title = "Users currently connected";
      totalsBadge.style.display = state.activeUsers.length > 0 ? "flex" : "none";
    } else {
      const text = `${sumTaken} / ${sumTotal}`;
      if (totalsLabel && totalsLabel.textContent !== "Seats")
        totalsLabel.textContent = "Seats";
      if (totalsValue && totalsValue.textContent !== text)
        totalsValue.textContent = text;
      totalsBadge.title = "Total taken / Total usable seats";
      if (sumTotal > 0 || sumTaken > 0) {
        totalsBadge.style.display = "flex";
      } else {
        totalsBadge.style.display = "none";
      }
    }
  }
  startCountdown(state);
  updateTabsOverflow(state);
}

export async function loadOccupancy(state: DialogState, signal?: AbortSignal) {
  const [occupancy, reportsOk, friends] = await Promise.all([
    fetchOccupancy(state.activeCampusId, signal),
    state.canReport ? loadSeatReports() : Promise.resolve(false),
    loadClusterFriends().catch(() => null),
  ]);
  if (friends) {
    state.friends = friends.list;
    state.me = friends.me;
  }
  // A rejected session (or a failed first read) hides the report layer.
  if (state.canReport && !reportsOk) state.canReport = false;
  state.occupancyCache = occupancy;
  state.lastUpdated = Date.now();
  applyOccupancy(state, occupancy);
  syncReportControls(state);
}

function updateBadge(state: DialogState) {
  const secs = Math.max(
    0,
    Math.ceil((POLL_INTERVAL - (Date.now() - state.lastUpdated)) / 1000),
  );
  const badgeText = state.shadow.getElementById("badge-text");
  if (badgeText) {
    badgeText.textContent = `${secs}s`;
  }
}

function startCountdown(state: DialogState) {
  const badge = state.shadow.getElementById("updated-badge");
  if (badge) badge.style.display = "";
  updateBadge(state);
  if (state.timers.countdown) return;
  state.timers.countdown = setInterval(() => {
    if (!state.dialog.isConnected) {
      if (state.timers.countdown) clearInterval(state.timers.countdown);
      state.timers.countdown = null;
      return;
    }
    if (document.hidden) return;
    updateBadge(state);
  }, 1000);
}

export function reapplyOccupancy(state: DialogState) {
  if (!state.occupancyCache) return;
  applyOccupancy(state, state.occupancyCache);
}
