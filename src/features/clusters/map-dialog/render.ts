import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import USBC_SVG from "../../../assets/svg/usbc.svg?raw";
import FRIENDS_SVG from "../../../assets/svg/friends.svg?raw";
import SORT_AZ_SVG from "../../../assets/svg/sort-az.svg?raw";
import SORT_ZA_SVG from "../../../assets/svg/sort-za.svg?raw";
import CAL_DOWN_SVG from "../../../assets/svg/calendar-arrow-down.svg?raw";
import CAL_UP_SVG from "../../../assets/svg/calendar-arrow-up.svg?raw";
import type { ActiveFilter, DialogState, SeatGeom, SeatOverlay } from "./context";
import { keyOf } from "./context";
import { normalizeSeatId } from "./seats";
import { seatIssueTooltipHtml } from "./seat-icons";
import {
  blockingSeatReasons,
  getComponentStatus,
  getMinorSeatIssues,
} from "./reports";
import { attachSeatActions } from "./seat-actions";

const PROFILE_BASE = "https://profile.intra.42.fr/users";

/**
 * Sets an avatar's `src` so the image loads as the intra page, not the
 * extension. In Firefox an `img.src` set from a content script loads with the
 * extension's principal: the request goes out cross-site with no intra cookies
 * and no Referer, and Cloudflare in front of cdn.intra.42.fr answers 403 for
 * some campuses (e.g. Vienna). Setting it through `wrappedJSObject` runs the
 * setter in the page's realm, so the load matches Intra's own cluster map.
 * Chrome has no `wrappedJSObject` and already loads it as the page.
 */
function setAvatarSrc(img: HTMLImageElement, url: string): void {
  const pageImg = (
    img as HTMLImageElement & { wrappedJSObject?: HTMLImageElement }
  ).wrappedJSObject;
  if (pageImg) pageImg.src = url;
  else img.src = url;
}

export interface OccupancyEntry {
  host: string;
  login: string;
  cdn_uri: string;
  begin_at: string;
  end_at: string | null;
}

export type ActiveSortMode = "name" | "since";

export const ACTIVE_SORT_DEFAULT = {
  mode: "name",
  nameDir: "asc",
  sinceDir: "desc",
} as const;

export function sortActiveUsers(
  list: OccupancyEntry[],
  mode: ActiveSortMode,
  nameDir: "asc" | "desc",
  sinceDir: "asc" | "desc",
): OccupancyEntry[] {
  return [...list].sort((a, b) => {
    if (mode === "since") {
      const at = new Date(a.begin_at).getTime();
      const bt = new Date(b.begin_at).getTime();
      const diff = at - bt;
      const result = sinceDir === "asc" ? diff : -diff;
      return result || a.login.localeCompare(b.login);
    }
    const cmp = a.login.localeCompare(b.login);
    return nameDir === "asc" ? cmp : -cmp;
  });
}

function parseViewBox(svg: SVGSVGElement): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const vb = (svg.getAttribute("viewBox") || "").split(/\s+/).map(Number);
  return {
    x: vb[0] || 0,
    y: vb[1] || 0,
    w: vb[2] || 1200,
    h: vb[3] || 800,
  };
}

/** Net rotation applied by the element itself and its SVG ancestors. */
function netRotation(el: Element, svg: SVGSVGElement): number {
  let deg = 0;
  let current: Element | null = el;
  while (current && current !== svg) {
    const tr = current.getAttribute("transform");
    if (tr) {
      const match = tr.match(/rotate\(\s*([\d.-]+)/);
      if (match) deg += parseFloat(match[1]) || 0;
    }
    current = current.parentElement;
  }
  return deg;
}

function seatElementIndex(svg: SVGSVGElement): Map<string, Element> {
  const byId = new Map<string, Element>();
  // Avatars are painted into the `image[id]` placeholder (the PWA fills it),
  // so measure the placeholder first: its transform can differ from the desk
  // rect, e.g. the angled seats in the Belgium `mi` map.
  for (const el of svg.querySelectorAll("image[id]")) {
    const key = normalizeSeatId(el.getAttribute("id")!);
    if (!byId.has(key)) byId.set(key, el);
  }
  for (const el of svg.querySelectorAll("[id]")) {
    const key = normalizeSeatId(el.getAttribute("id")!);
    if (!byId.has(key)) byId.set(key, el);
  }
  return byId;
}

/**
 * Seat geometry in SVG user units: it never changes for a given map, so it is
 * computed once (with one rect per seat) and cached in `state.seatGeomCache`.
 */
function computeSeatGeoms(
  svg: SVGSVGElement,
  seatPositions: Map<string, { x: number; y: number; w: number; h: number }>,
): Map<string, SeatGeom> | null {
  const rect = svg.getBoundingClientRect();
  const viewBox = parseViewBox(svg);
  const scale = rect.width > 0 ? rect.width / viewBox.w : 0;
  if (scale <= 0) return null;
  const byId = seatElementIndex(svg);
  const geoms = new Map<string, SeatGeom>();

  for (const [key, pos] of seatPositions) {
    const el = byId.get(key);
    if (el) {
      const box = el.getBoundingClientRect();
      geoms.set(key, {
        cx: (box.left + box.width / 2 - rect.left) / scale,
        cy: (box.top + box.height / 2 - rect.top) / scale,
        w: pos.w,
        h: pos.h,
        rotationDeg: netRotation(el, svg),
        round:
          el.tagName.toLowerCase() === "circle" ||
          (el.getAttribute("clip-path") || "").includes("circle"),
      });
    } else {
      geoms.set(key, {
        cx: pos.x + pos.w / 2,
        cy: pos.y + pos.h / 2,
        w: pos.w,
        h: pos.h,
        rotationDeg: 0,
        round: false,
      });
    }
  }
  return geoms;
}

/** (Re)builds the overlay container for the map currently on screen. */
function ensureSeatOverlay(state: DialogState): SeatOverlay | null {
  const mapArea = state.shadow.getElementById("map-area") as HTMLElement | null;
  const svg = mapArea?.querySelector("svg") as SVGSVGElement | null;
  if (!mapArea || !svg) {
    state.overlay = null;
    return null;
  }
  const existing = state.overlay;
  if (existing && existing.svg === svg && existing.container.isConnected) {
    return existing;
  }

  const key = keyOf(state.activeCampusId, state.activeCluster.id);
  const viewBox = parseViewBox(svg);
  const rect = svg.getBoundingClientRect();
  const baseScale = rect.width > 0 ? rect.width / viewBox.w : 0;
  if (baseScale <= 0) return null;

  let geoms = state.seatGeomCache.get(key);
  if (!geoms) {
    const positions = state.seatPosCache.get(key);
    if (!positions || positions.size === 0) return null;
    const computed = computeSeatGeoms(svg, positions);
    if (!computed) return null;
    geoms = computed;
    state.seatGeomCache.set(key, geoms);
  }

  const container = document.createElement("div");
  container.id = "seat-overlay";
  container.style.cssText =
    "position:absolute;top:0;left:0;transform-origin:0 0;pointer-events:none;";
  mapArea.appendChild(container);

  // Seats the map builder marked as having a newer computer.
  const newerSeats = new Set<string>();
  for (const rect of svg.querySelectorAll("rect.seat-newer[id]")) {
    const id = (rect.getAttribute("id") || "").trim();
    if (id) newerSeats.add(normalizeSeatId(id));
  }

  // Geometry keys are normalized (hyphens stripped); reports and links use the
  // raw id (e.g. `fu-r1-p1`), so keep a mapping.
  const rawIds = new Map<string, string>();
  for (const el of svg.querySelectorAll("[id]")) {
    const raw = (el.getAttribute("id") || "").trim().toLowerCase();
    if (!raw) continue;
    const key = normalizeSeatId(raw);
    if (!rawIds.has(key)) rawIds.set(key, raw);
  }

  const overlay: SeatOverlay = {
    mapArea,
    svg,
    container,
    links: new Map(),
    geoms,
    rawIds,
    decorations: new Map(),
    hotspots: new Map(),
    newerSeats,
    viewBox,
    baseScale,
  };
  state.overlay = overlay;
  attachSeatActions(state, overlay);
  return overlay;
}

function createSeatLink(
  geom: SeatGeom,
  scale: number,
  hostKey: string,
): HTMLAnchorElement {
  const width = geom.w * scale;
  const height = geom.h * scale;
  const link = document.createElement("a");
  link.className = "seat-link";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.style.cssText = [
    "pointer-events:auto;",
    `left:${geom.cx * scale - width / 2}px;`,
    `top:${geom.cy * scale - height / 2}px;`,
    `width:${width}px;height:${height}px;`,
    geom.rotationDeg !== 0 ? `transform:rotate(${geom.rotationDeg}deg);` : "",
    geom.round ? "border-radius:50%;" : "",
  ].join("");
  if (geom.round) link.dataset.round = "true";
  link.dataset.host = hostKey;

  const avatar = document.createElement("img");
  avatar.loading = "lazy";
  avatar.decoding = "async";
  link.appendChild(avatar);

  // Friend ring as its own layer above the avatar. An inset box-shadow would be
  // painted under the <img>, which is why it looked invisible.
  const ring = document.createElement("span");
  ring.className = "seat-friend-ring";
  ring.setAttribute("aria-hidden", "true");
  link.appendChild(ring);

  return link;
}

function updateSeatLink(link: HTMLAnchorElement, seat: OccupancyEntry): void {
  const since = new Date(seat.begin_at);
  const timeStr = since.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  link.href = `${PROFILE_BASE}/${seat.login}`;
  link.dataset.login = seat.login;
  link.setAttribute("data-tip", `${seat.login} - since ${timeStr}`);
  link.setAttribute("data-tip-size", "15px");

  const avatar = link.firstElementChild as HTMLImageElement | null;
  if (!avatar) return;
  avatar.alt = seat.login;
  if (avatar.getAttribute("src") !== seat.cdn_uri)
    setAvatarSrc(avatar, seat.cdn_uri);
}

function placeSeatLink(
  link: HTMLAnchorElement,
  geom: SeatGeom,
  scale: number,
): void {
  const width = geom.w * scale;
  const height = geom.h * scale;
  link.style.left = `${geom.cx * scale - width / 2}px`;
  link.style.top = `${geom.cy * scale - height / 2}px`;
  link.style.width = `${width}px`;
  link.style.height = `${height}px`;
}

/** Re-lays the avatars at the current zoom (keeps them crisp when zooming). */
function relayoutSeatLinks(overlay: SeatOverlay, scale: number): void {
  overlay.baseScale = scale;
  for (const [hostKey, link] of overlay.links) {
    const geom = overlay.geoms.get(hostKey);
    if (!geom) continue;
    placeSeatLink(link, geom, scale);
  }
}

/**
 * Updates the avatar overlay for the map on screen: the container transform
 * follows zoom/resize for free, and only seats whose occupant changed are
 * touched. Safe to call on every poll and resize frame.
 */
export function renderSeatOverlays(
  state: DialogState,
  occupancy: Map<string, OccupancyEntry>,
): void {
  const overlay = ensureSeatOverlay(state);
  if (!overlay) return;

  const svgRect = overlay.svg.getBoundingClientRect();
  if (svgRect.width === 0 || svgRect.height === 0) return;
  const mapRect = overlay.mapArea.getBoundingClientRect();
  const scale = svgRect.width / overlay.viewBox.w;
  // A big zoom change re-lays the avatars once, so they stay sharp; small
  // changes (window resize, a zoom step) are handled by the container transform.
  if (Math.abs(scale / overlay.baseScale - 1) > 0.5) {
    relayoutSeatLinks(overlay, scale);
  }
  const zoom = scale / overlay.baseScale;
  const originX = svgRect.left - mapRect.left + overlay.mapArea.scrollLeft;
  const originY = svgRect.top - mapRect.top + overlay.mapArea.scrollTop;
  overlay.container.style.transform = `translate(${originX}px, ${originY}px) scale(${zoom})`;

  const occupied = new Set<string>();
  const reportHosts = new Map<string, string>();
  for (const [host, seat] of occupancy) {
    const hostKey = normalizeSeatId(host);
    occupied.add(hostKey);
    reportHosts.set(hostKey, host.trim().toLowerCase());
    const geom = overlay.geoms.get(hostKey);
    if (!geom) continue;
    let link = overlay.links.get(hostKey);
    if (!link) {
      link = createSeatLink(geom, overlay.baseScale, hostKey);
      overlay.links.set(hostKey, link);
      overlay.container.appendChild(link);
    }
    // Reports and friend matching need the real host id, not the normalized
    // geometry key.
    const rawHost = host.trim().toLowerCase();
    link.dataset.reportHost = rawHost;
    link.classList.toggle("seat-newer", overlay.newerSeats.has(hostKey));

    const login = seat.login.trim().toLowerCase();
    const isFriend =
      Boolean(login) && login !== state.me && state.friends.has(login);
    link.classList.toggle("seat-friend", isFriend);

    if (link.dataset.login === seat.login) continue;
    updateSeatLink(link, seat);
  }

  for (const [hostKey, link] of [...overlay.links]) {
    if (occupied.has(hostKey)) continue;
    link.remove();
    overlay.links.delete(hostKey);
  }

  renderSeatDecorations(state, overlay, occupied, reportHosts);
  syncSeatHotspots(state, overlay, occupied);
}

/** Red tint for a seat whose computer is broken (Power/Network). */
function setBrokenTint(
  overlay: SeatOverlay,
  key: string,
  on: boolean,
): void {
  const raw = overlay.rawIds.get(key) ?? key;
  const escaped = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(raw) : raw;
  const rect = overlay.svg.querySelector<Element>(
    `rect[id="${escaped}"]`,
  );
  rect?.classList.toggle("seat-broken", on);
  overlay.links.get(key)?.classList.toggle("seat-broken", on);
}

/** Draws the report cross and the USB-C glyph for the current map. */
function renderSeatDecorations(
  state: DialogState,
  overlay: SeatOverlay,
  occupied: Set<string>,
  reportHosts: Map<string, string>,
): void {
  if (!state.canReport) {
    for (const decoration of overlay.decorations.values()) decoration.remove();
    overlay.decorations.clear();
    for (const key of overlay.geoms.keys()) setBrokenTint(overlay, key, false);
    return;
  }
  const scale = overlay.baseScale;
  for (const [key, geom] of overlay.geoms) {
    // Match reports on the exact host id (not the normalized geometry key), so
    // two seats can never share a report through separator normalization. For
    // occupied seats prefer the API's host, which is what the report sheet
    // reads and writes; it can differ in formatting from the SVG id.
    const host = reportHosts.get(key) ?? overlay.rawIds.get(key) ?? key;
    // A cross means the seat has no computer at all (presence answer). A broken
    // computer (Power/Network) is a red tint instead.
    const noComputer =
      getComponentStatus(host, "computer")?.status === "broken";
    const reasons = blockingSeatReasons(host);
    const blocking = reasons.length > 0;
    setBrokenTint(overlay, key, blocking && !noComputer);
    const usbc =
      !occupied.has(key) &&
      getComponentStatus(host, "usbc")?.status === "works";
    // Crossed or broken seats only show that: the triangle is reserved for
    // seats whose only issues are non-blocking (keyboard, mouse scroll).
    const issues = noComputer || blocking ? [] : getMinorSeatIssues(host);
    const issueKey = issues.join("+");
    const existing = overlay.decorations.get(key);

    if (!noComputer && !usbc && !issueKey) {
      if (existing) {
        existing.remove();
        overlay.decorations.delete(key);
      }
      continue;
    }

    let decoration = existing;
    if (!decoration) {
      decoration = document.createElement("div");
      decoration.className = "seat-decoration";
      decoration.dataset.seat = key;
      overlay.container.appendChild(decoration);
      overlay.decorations.set(key, decoration);
    }

    // The cross node only exists for a seat with no computer. This is
    // structural, so a USB-C-only seat can never render a cross.
    const content = `${noComputer ? "cross" : ""}${usbc ? "usbc" : ""}${
      issueKey ? `warn:${issueKey}` : ""
    }`;
    if (decoration.dataset.content !== content) {
      decoration.dataset.content = content;
      render(
        html`${noComputer
          ? html`<svg
              class="seat-cross"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M18 18 L82 82 M82 18 L18 82"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>`
          : ""}
        ${usbc
          ? html`<span class="seat-usbc">${unsafeHTML(USBC_SVG)}</span>`
          : ""}
        ${issueKey
          ? html`<svg
              class="seat-warning"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              data-tip-html="${seatIssueTooltipHtml(issues)}"
              data-tip-size="12px"
              aria-hidden="true"
            >
              <path
                d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"
              />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>`
          : ""}`,
        decoration,
      );
    }

    decoration.dataset.host = host;
    placeSeatBox(decoration, geom, scale);
  }
}

/** Transparent buttons over every seat, used by report mode and long-press. */
function syncSeatHotspots(
  state: DialogState,
  overlay: SeatOverlay,
  occupied: Set<string>,
): void {
  overlay.container.classList.toggle("report-mode", state.reportMode);
  const scale = overlay.baseScale;
  for (const [key, geom] of overlay.geoms) {
    const host = overlay.rawIds.get(key) ?? key;
    let hotspot = overlay.hotspots.get(key);
    if (!hotspot) {
      hotspot = document.createElement("button");
      hotspot.type = "button";
      hotspot.className = "seat-hotspot";
      hotspot.dataset.reportHost = host;
      hotspot.setAttribute("aria-label", `Report an issue for ${host}`);
      overlay.container.appendChild(hotspot);
      overlay.hotspots.set(key, hotspot);
    } else if (hotspot.dataset.reportHost !== host) {
      hotspot.dataset.reportHost = host;
      hotspot.setAttribute("aria-label", `Report an issue for ${host}`);
    }
    hotspot.classList.toggle("seat-hotspot-empty", !occupied.has(key));
    hotspot.classList.toggle("report-mode", state.reportMode);
    // Without a cloud session the report targets must not swallow clicks.
    hotspot.style.pointerEvents = state.canReport ? "" : "none";
    placeSeatBox(hotspot, geom, scale);
  }
}

function placeSeatBox(el: HTMLElement, geom: SeatGeom, scale: number): void {
  const width = geom.w * scale;
  const height = geom.h * scale;
  el.style.left = `${geom.cx * scale - width / 2}px`;
  el.style.top = `${geom.cy * scale - height / 2}px`;
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.style.transform = geom.rotationDeg ? `rotate(${geom.rotationDeg}deg)` : "";
  if (geom.round) el.style.borderRadius = "50%";
}

const ACTIVE_FILTERS: { key: ActiveFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "seats", label: "Seats" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "friends", label: "Friends" },
];

/** Icon for a sort button, shared with the control sync in active-sort.ts. */
export function activeSortIcon(
  mode: ActiveSortMode,
  dir: "asc" | "desc",
): string {
  if (mode === "name") return dir === "asc" ? SORT_AZ_SVG : SORT_ZA_SVG;
  return dir === "desc" ? CAL_DOWN_SVG : CAL_UP_SVG;
}

function sortButton(
  state: DialogState,
  id: "sort-name" | "sort-since",
  mode: ActiveSortMode,
  label: string,
): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = id;
  const on = state.activeSortMode === mode;
  btn.className = `btn btn-sm gap-1 ${on ? "btn-accent" : "btn-ghost"}`;
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  const icon = document.createElement("span");
  icon.className =
    "sort-icon size-3.5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full";
  render(
    unsafeHTML(
      activeSortIcon(
        mode,
        mode === "name" ? state.activeNameDir : state.activeSinceDir,
      ).replace("<svg", '<svg width="14" height="14"'),
    ),
    icon,
  );
  const text = document.createElement("span");
  text.className = "sort-label";
  text.textContent = label;
  btn.append(icon, text);
  return btn;
}

/** Builds the Active tab chrome (search, filter, sort, grid) once per mount. */
function buildActiveView(state: DialogState): HTMLElement {
  const view = document.createElement("div");
  view.className = "active-view";

  const toolbar = document.createElement("div");
  toolbar.className = "active-toolbar";

  const row = document.createElement("div");
  row.className = "active-toolbar-row";

  const search = document.createElement("input");
  search.type = "search";
  search.className = "input input-sm active-search";
  search.placeholder = "Filter by login or seat…";
  search.value = state.activeQuery;
  search.setAttribute("aria-label", "Filter connected users");
  search.addEventListener("input", () => {
    state.activeQuery = search.value;
    renderActiveList(state, state.activeUsers);
  });

  const filters = document.createElement("div");
  filters.className = "join shrink-0";
  for (const { key, label } of ACTIVE_FILTERS) {
    const btn = document.createElement("button");
    btn.type = "button";
    const on = state.activeFilter === key;
    btn.className = `btn btn-sm join-item btn-accent${
      on ? "" : " btn-outline"
    }`;
    btn.dataset.activeFilter = key;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = label;
    filters.appendChild(btn);
  }

  const count = document.createElement("span");
  count.className = "active-count badge badge-sm badge-accent shrink-0";

  const sorts = document.createElement("div");
  sorts.className = "flex items-center gap-1 shrink-0";
  sorts.append(
    sortButton(state, "sort-name", "name", "Name"),
    sortButton(state, "sort-since", "since", "Time"),
  );

  row.append(search, filters, count, sorts);
  toolbar.append(row);
  const grid = document.createElement("div");
  grid.className = "active-grid";
  view.append(toolbar, grid);
  return view;
}

/** A cluster seat, or the Wi-Fi label for wireless sessions. */
function isWifiHost(host: string): boolean {
  return host.trim().toLowerCase().startsWith("wifi-");
}

function activeCard(state: DialogState, user: OccupancyEntry): HTMLElement {
  const card = document.createElement("div");
  card.className = "active-card";

  const since = new Date(user.begin_at);
  const connectedAt = since.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const profile = `${PROFILE_BASE}/${user.login}`;
  const wifi = isWifiHost(user.host);

  const avatarLink = document.createElement("a");
  avatarLink.className = "active-avatar-link";
  avatarLink.href = profile;
  avatarLink.target = "_blank";
  avatarLink.rel = "noopener noreferrer";
  avatarLink.setAttribute("aria-label", `Open ${user.login}'s profile`);
  const avatar = document.createElement("img");
  avatar.className = "active-avatar";
  avatar.alt = "";
  setAvatarSrc(avatar, user.cdn_uri);

  const isFriend = (() => {
    const loginKey = user.login.trim().toLowerCase();
    return Boolean(
      loginKey && loginKey !== state.me && state.friends.has(loginKey),
    );
  })();
  avatar.classList.toggle("is-friend", isFriend);
  avatarLink.appendChild(avatar);

  const login = document.createElement("a");
  login.className = "active-login";
  login.href = profile;
  login.target = "_blank";
  login.rel = "noopener noreferrer";
  const loginText = document.createElement("span");
  loginText.className = "active-login-text";
  loginText.textContent = user.login;
  login.appendChild(loginText);

  // The seat itself is the way onto the map: a Wi-Fi session has no seat.
  const location = document.createElement(wifi ? "span" : "button");
  location.className = "active-location";
  if (wifi) {
    location.classList.add("is-static");
    location.textContent = "Wi-Fi";
    location.setAttribute("data-tip", `Connected over Wi-Fi · since ${connectedAt}`);
  } else if (location instanceof HTMLButtonElement) {
    location.type = "button";
    location.textContent = user.host;
    location.setAttribute("data-tip", "Show this seat on the map");
    location.addEventListener("click", () => state.onOpenSeat?.(user.host));
  }
  location.dataset.tipSize = "13px";

  const age = document.createElement("span");
  age.className = "active-since";
  age.textContent = formatTimeAgo(since.getTime());
  age.setAttribute("data-tip", `Connected since ${connectedAt}`);
  age.dataset.tipSize = "13px";

  const badges = document.createElement("div");
  badges.className = "active-badges";
  badges.append(location, age);

  const info = document.createElement("div");
  info.className = "active-info";
  info.append(login, badges);
  card.append(avatarLink, info);

  if (isFriend) {
    const friend = document.createElement("span");
    friend.className = "active-friend-icon";
    friend.title = "Friend";
    friend.setAttribute("aria-label", "Friend");
    render(
      unsafeHTML(
        FRIENDS_SVG.replace(
          "<svg",
          '<svg fill="currentColor" width="13" height="13"',
        ),
      ),
      friend,
    );
    // Sit the glyph on the avatar's corner: the card body belongs to the info
    // column now.
    avatarLink.appendChild(friend);
  }
  return card;
}

export function renderActiveList(
  state: DialogState,
  users: OccupancyEntry[],
): void {
  const { shadow } = state;
  const mapArea = shadow.getElementById("map-area");
  if (!mapArea) return;
  mapArea.style.position = "";

  let view = mapArea.querySelector<HTMLElement>(".active-view");
  if (!view) {
    view = buildActiveView(state);
    mapArea.replaceChildren(view);
  }
  const grid = view.querySelector<HTMLElement>(".active-grid");
  if (!grid) return;

  const query = state.activeQuery.trim().toLowerCase();
  const shown = query
    ? users.filter(
        (user) =>
          user.login.toLowerCase().includes(query) ||
          user.host.toLowerCase().includes(query),
      )
    : users;

  const input = view.querySelector<HTMLInputElement>(".active-search");
  if (input && input.value !== state.activeQuery) input.value = state.activeQuery;
  const count = view.querySelector<HTMLElement>(".active-count");
  if (count) {
    count.textContent = query
      ? `${shown.length} / ${users.length}`
      : `${users.length} online`;
  }

  if (shown.length === 0) {
    const empty = document.createElement("p");
    empty.className = "active-empty";
    empty.textContent =
      users.length === 0
        ? "No one connected"
        : `No one matches \u201c${state.activeQuery.trim()}\u201d`;
    grid.replaceChildren(empty);
    return;
  }
  grid.replaceChildren(...shown.map((user) => activeCard(state, user)));
}

export function formatTimeAgo(ts: number): string {
  const secs = (Date.now() - ts) / 1000;
  if (secs < 3) return "now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  return `${Math.round(mins / 60)}h`;
}
