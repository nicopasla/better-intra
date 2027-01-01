import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { adoptShadowStyles } from "../../utils/shadow-styles.ts";
import {
  AUTO_REFRESH_MS,
  STALE_ONLINE_MS,
  FriendData,
  addFriend,
  clearFriendsCache,
  fetchFriendsData,
  getFriendsList,
  isFriend,
  readFriendsCache,
  removeFriend,
} from "./friends.ts";
import {
  loginWith42,
  clearAuthFailed,
  syncFriendsList,
} from "../account/account.ts";
import { getConfig, getConfigMany } from "../../config.ts";
import {
  THEMES,
  getEffectiveTheme,
  getIsLight,
} from "../profile/theme/theme-manager.ts";
import { bindTooltips } from "../../utils/tooltip.ts";
import { formatTimeAgo, formatTimeAgoCompact } from "../../utils/dates.ts";
import { CLUSTERS, getClusterData } from "../clusters/clusters.data.ts";
import FRIENDS_SVG from "../../assets/svg/friends.svg?raw";
import GHOST_SVG from "../../assets/svg/ghost.svg?raw";
import WARNING_SVG from "../../assets/svg/triangle-exclamation.svg?raw";
import FORTY_TWO_SVG from "../../assets/svg/42_Logo.svg?raw";
import GLOBE_SVG from "../../assets/svg/globe-lucide.svg?raw";
import SORT_AZ_SVG from "../../assets/svg/sort-az.svg?raw";
import SORT_ZA_SVG from "../../assets/svg/sort-za.svg?raw";
import CLOCK_ARROW_UP_SVG from "../../assets/svg/clock-arrow-up.svg?raw";
import CLOCK_ARROW_DOWN_SVG from "../../assets/svg/clock-arrow-down.svg?raw";
import RANKING_SVG from "../../assets/svg/ranking.svg?raw";
import WALLET_SVG from "../../assets/svg/wallet.svg?raw";
import EVAL_SVG from "../../assets/svg/eval.svg?raw";
import TRASH_SVG from "../../assets/svg/trash.svg?raw";
import PLUS_SVG from "../../assets/svg/plus.svg?raw";
import ARROW_SHARE_SVG from "../../assets/svg/arrow_share.svg?raw";
import RELOAD_SVG from "../../assets/svg/reload.svg?raw";
import ROTATE_CCW_CLOCK_SVG from "../../assets/svg/rotate-ccw-clock.svg?raw";

const HOST_ID = "friends-widget-host";

const MEDALS = ["medal-glow-gold", "medal-glow-silver", "medal-glow-bronze"];

const showingOriginalAvatars = new Map<string, boolean>();

function levelFraction(level: number): number {
  return level % 1;
}

function renderLevelBar(level: number) {
  const pct = Math.round(levelFraction(level) * 100);
  const whole = Math.floor(level);
  return html`
    <div class="flex items-center gap-1.5 w-full">
      <progress
        class="progress progress-primary flex-1"
        value="${pct}"
        max="100"
        style="height:1rem"
        aria-label="Level progress to level ${whole + 1}"
      ></progress>
      <span class="text-lg font-bold font-mono opacity-60 w-8 shrink-0"
        >${whole + 1}</span
      >
    </div>
  `;
}

function renderFriendRow(
  friend: FriendData,
  rank = -1,
  showCustomAvatars = true,
  deleteMode = false,
  selected = false,
  onToggleSelect?: (login: string) => void,
  staleOnline = false,
) {
  const medalClass = rank >= 0 && rank < MEDALS.length ? MEDALS[rank] : "";
  const hasCustom = !!(
    showCustomAvatars &&
    friend.customAvatar &&
    friend.customAvatar !== friend.avatar
  );
  const showingOriginal = showingOriginalAvatars.get(friend.login) ?? false;
  const showCustom = hasCustom && !showingOriginal;
  const currentSrc =
    hasCustom && !showingOriginal ? friend.customAvatar : friend.avatar;
  const toggleTitle = hasCustom
    ? showingOriginal
      ? "Click to view custom avatar"
      : "Click to view original avatar"
    : "";

  const toggleCustom = hasCustom
    ? (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
        const isOrig = showingOriginalAvatars.get(friend.login) ?? false;
        showingOriginalAvatars.set(friend.login, !isOrig);
        renderWidgetUI();
      }
    : undefined;

  return html`
    <!-- Avatar -->
    <div class="shrink-0 flex items-center" data-ft-avatar-col>
      <a
        href="https://profile-v3.intra.42.fr/users/${friend.login}"
        target="_blank"
        rel="noopener noreferrer"
        class="flex"
        @click="${(e: Event) => e.stopPropagation()}"
      >
        ${currentSrc
          ? html`<div class="avatar ${friend.isOnline ? "avatar-online" : ""}">
              ${showCustom
                ? html`<div
                    class="w-14 h-14 rounded-full cursor-pointer ${medalClass}"
                    style="border-radius:${friend.avatarShape === "square"
                      ? "0"
                      : "9999px"};background-image:url(${currentSrc});background-size:${friend.avatarScale ??
                    100}%;background-position:${friend.avatarPosX ??
                    50}% ${friend.avatarPosY ??
                    50}%;background-color:${friend.avatarBg ||
                    "transparent"};background-repeat:no-repeat;"
                    data-tip="${toggleTitle}"
                    @click="${toggleCustom}"
                  ></div>`
                : html`<div class="w-14 h-14 rounded-full ${medalClass}">
                    <img
                      src="${currentSrc}"
                      alt="${friend.login}"
                      loading="lazy"
                      data-tip="${toggleTitle}"
                      @click="${toggleCustom}"
                      @error="${(e: Event) => {
                        const img = e.target as HTMLImageElement;
                        if (img.dataset.fallback === "letter") return;
                        if (
                          hasCustom &&
                          !img.dataset.fallback &&
                          friend.avatar
                        ) {
                          img.dataset.fallback = "42";
                          img.src = friend.avatar;
                          return;
                        }
                        img.dataset.fallback = "letter";
                        const container = img.closest(".avatar");
                        if (!container) return;
                        const wrapper =
                          container.querySelector<HTMLElement>(".w-14");
                        if (!wrapper) return;
                        render(
                          html`<span class="text-base font-bold"
                            >${friend.login[0].toUpperCase()}</span
                          >`,
                          wrapper,
                        );
                        container.classList.add("avatar-placeholder");
                        container.classList.remove("avatar-online");
                        img.remove();
                      }}"
                    />
                  </div>`}
            </div>`
          : html`<div
              class="avatar avatar-placeholder ${friend.isOnline
                ? "avatar-online"
                : ""}"
            >
              <div class="w-14 h-14 rounded-full ${medalClass}">
                <span class="text-base font-bold"
                  >${friend.login[0].toUpperCase()}</span
                >
              </div>
            </div>`}
      </a>
    </div>

    <!-- Main info -->
    <a
      href="https://profile-v3.intra.42.fr/users/${friend.login}"
      target="_blank"
      rel="noopener noreferrer"
      class="no-underline text-base-content"
      data-ft-info
      @click="${(e: Event) => e.stopPropagation()}"
    >
      <!-- Login + display name -->
      <div
        class="flex items-center gap-1.5 flex-wrap min-w-0"
        data-ft-row="name"
      >
        <span class="font-bold text-lg text-primary">${friend.login}</span>
        ${friend.displayName && friend.displayName !== friend.login
          ? html`<span class="text-sm opacity-80 truncate"
              >${friend.displayName}</span
            >`
          : ""}
      </div>

      <!-- Grade + pool + location -->
      ${friend.grade ||
      friend.poolLabel ||
      (friend.isOnline && friend.lastSeen) ||
      (!friend.isOnline && friend.lastOnlineTimestamp)
        ? html` <div
            class="flex items-center gap-1 flex-wrap min-w-0"
            data-ft-row="meta"
          >
            ${[
              friend.grade
                ? html`<span
                    class="badge badge-md gap-1 px-2"
                    style="color:color-mix(in oklab, var(--color-accent) 75%, var(--color-base-content));border:3px solid color-mix(in oklab, var(--color-accent) 40%, transparent);background-color:color-mix(in oklab, var(--color-accent) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;"
                    >${friend.grade}</span
                  >`
                : "",
              friend.poolLabel
                ? html`<span
                    class="badge badge-md gap-1 px-2"
                    style="color:color-mix(in oklab, var(--color-accent) 75%, var(--color-base-content));border:3px solid color-mix(in oklab, var(--color-accent) 40%, transparent);background-color:color-mix(in oklab, var(--color-accent) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;"
                    >${friend.poolLabel}</span
                  >`
                : "",
              friend.isOnline && friend.lastSeen
                ? html`<a
                    href="${clusterUrl(friend.lastSeen)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="badge badge-success badge-md gap-1 px-2 hover:brightness-110 transition-all cursor-pointer no-underline ${staleOnline
                      ? "opacity-50"
                      : ""}"
                    style="color:color-mix(in oklab, var(--color-success) 75%, var(--color-base-content));background-color:color-mix(in oklab, var(--color-success) 10%, transparent);border:3px solid color-mix(in oklab, var(--color-success) 55%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;font-weight:600;"
                    data-tip="${staleOnline
                      ? `Last known seat ${friend.lastSeen} — online status may be stale`
                      : `View ${friend.lastSeen} on cluster map`}"
                  >
                    <span class="text-sm font-semibold"
                      >${friend.lastSeen}</span
                    >
                    <span
                      class="size-2.5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                      >${unsafeHTML(ARROW_SHARE_SVG)}</span
                    >
                  </a>`
                : !friend.isOnline && friend.lastOnlineTimestamp
                  ? html`<span
                      class="badge badge-md gap-1 px-2 font-mono"
                      data-tip="Last connected"
                      style="color:color-mix(in oklab, var(--color-accent) 75%, var(--color-base-content));border:3px solid color-mix(in oklab, var(--color-accent) 40%, transparent);background-color:color-mix(in oklab, var(--color-accent) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;"
                      ><span
                        class="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                        >${unsafeHTML(svgIcon(ROTATE_CCW_CLOCK_SVG))}</span
                      >${formatTimeAgoCompact(friend.lastOnlineTimestamp)}</span
                    >`
                  : "",
            ].filter((part) => part)}
          </div>`
        : ""}

      <!-- Level + wallet + evaluation badges (full-width row) -->
      <div
        class="flex items-center gap-1.5 flex-wrap min-w-0"
        data-ft-badges
      >
        <span
          class="badge badge-md badge-primary gap-1.5 px-2 ${medalClass}"
          data-ft-level-badge
          style="color:color-mix(in oklab, var(--color-primary) 75%, var(--color-base-content));background-color:color-mix(in oklab, var(--color-primary) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;font-weight:600;"
        >
          <span
            class="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
            >${unsafeHTML(svgIcon(RANKING_SVG))}</span
          >
          <span class="text-xs font-semibold opacity-70">Level</span>
          <span class="text-sm font-bold font-mono"
            >${friend.level.toFixed(2)}</span
          >
        </span>
        <span class="flex items-center gap-1.5 flex-wrap" data-ft-points>
          <span
            class="badge badge-md gap-1.5 px-2"
            data-tip="Wallet"
            style="color:color-mix(in oklab, var(--color-warning) 75%, var(--color-base-content));border:3px solid color-mix(in oklab, var(--color-warning) 45%, transparent);background-color:color-mix(in oklab, var(--color-warning) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;font-weight:600;"
          >
            <span
              class="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(svgIcon(WALLET_SVG))}</span
            >
            <span class="text-xs font-semibold opacity-70">Wallet</span>
            <span class="text-sm font-bold font-mono">${friend.wallet}</span>
          </span>
          <span
            class="badge badge-md gap-1.5 px-2"
            data-tip="Evaluation points"
            style="color:color-mix(in oklab, var(--color-info) 75%, var(--color-base-content));border:3px solid color-mix(in oklab, var(--color-info) 45%, transparent);background-color:color-mix(in oklab, var(--color-info) 10%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;font-weight:600;"
          >
            <span
              class="w-4 h-4 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(svgIcon(EVAL_SVG))}</span
            >
            <span class="text-xs font-semibold opacity-70">Ev.P</span>
            <span class="text-sm font-bold font-mono"
              >${friend.correctionPoints}</span
            >
          </span>
        </span>
      </div>
    </a>

    ${deleteMode
      ? html`<label
          class="shrink-0 self-center flex items-center cursor-pointer"
          data-ft-delete-col
          @click="${(e: Event) => e.stopPropagation()}"
        >
          <input
            type="checkbox"
            class="checkbox checkbox-error checkbox-sm"
            .checked="${selected}"
            @change="${() => onToggleSelect?.(friend.login)}"
            aria-label="Select ${friend.login} for deletion"
          />
        </label>`
      : ""}
  `;
}

function clusterUrl(location: string): string {
  const cluster = CLUSTERS.find((c) => location.startsWith(c.name));
  const hash = cluster ? `#cluster-${cluster.id}` : "";
  return `https://meta.intra.42.fr/clusters?seat=${location}${hash}`;
}

function renderEmpty() {
  return html`
    <div class="flex flex-col items-center gap-2 py-16 opacity-40">
      <span
        class="w-16 h-16 [&>svg]:w-full [&>svg]:h-full [&>svg]:stroke-current"
        >${unsafeHTML(GHOST_SVG)}</span
      >
      <p class="text-sm font-bold">No friends yet</p>
      <p class="text-xs">Add one using the input below</p>
    </div>
  `;
}

function renderLoadError(onRefresh: () => void) {
  return html`
    <div class="flex flex-col items-center gap-2 py-16 px-6 text-center">
      <span
        class="w-16 h-16 opacity-40 [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
        >${unsafeHTML(FRIENDS_SVG)}</span
      >
      <p class="text-sm font-bold">Couldn't load your friends</p>
      <p class="text-xs opacity-60">
        Your list is saved — the server didn't answer.
      </p>
      <button
        type="button"
        class="btn btn-primary btn-sm font-bold mt-2"
        @click="${onRefresh}"
      >
        Retry
      </button>
    </div>
  `;
}

type SortMode = "name" | "level" | "wallet" | "correction" | "recent";
type SortDir = "asc" | "desc";

const SORT_DEFAULTS: Record<SortMode, SortDir> = {
  name: "asc",
  level: "desc",
  wallet: "desc",
  correction: "desc",
  recent: "desc",
};

const SORT_ICONS: Record<Exclude<SortMode, "name" | "recent">, string> = {
  level: RANKING_SVG,
  wallet: WALLET_SVG,
  correction: EVAL_SVG,
};

function sortModeIcon(mode: SortMode, dir: SortDir): string {
  if (mode === "name") {
    return dir === "asc" ? SORT_AZ_SVG : SORT_ZA_SVG;
  }
  if (mode === "recent") {
    return dir === "asc" ? CLOCK_ARROW_UP_SVG : CLOCK_ARROW_DOWN_SVG;
  }
  return SORT_ICONS[mode];
}

function sortFriends(
  friends: FriendData[],
  mode: SortMode,
  dir: SortDir = "desc",
): FriendData[] {
  const sorted = [...friends];
  const dirMul = dir === "desc" ? 1 : -1;
  switch (mode) {
    case "name":
      sorted.sort(
        (a, b) => a.login.localeCompare(b.login) * (dir === "desc" ? -1 : 1),
      );
      break;
    case "level":
      sorted.sort((a, b) => (b.level - a.level) * dirMul);
      break;
    case "wallet":
      sorted.sort((a, b) => (b.wallet - a.wallet) * dirMul);
      break;
    case "correction":
      sorted.sort((a, b) => (b.correctionPoints - a.correctionPoints) * dirMul);
      break;
    case "recent":
      sorted.sort((a, b) => {
        const at = a.lastOnlineTimestamp;
        const bt = b.lastOnlineTimestamp;
        if (at == null && bt == null) return 0;
        if (at == null) return 1;
        if (bt == null) return -1;
        return (bt - at) * dirMul;
      });
      break;
  }
  return sorted;
}

interface WidgetState {
  open: boolean;
  loading: boolean;
  loadError: boolean;
  friends: FriendData[];
  sortBy: SortMode;
  sortDir: SortDir;
  onlineOnly: boolean;
  addInput: string;
  addLoading: boolean;
  addError: string;
  addOpen: boolean;
  lastFetch: number | null;
  theme: string;
  needsReconnect: boolean;
  notConnected: boolean;
  onToggle: () => void;
  onRefresh: () => void;
  onSortChange: (mode: SortMode, dir: SortDir) => void;
  onToggleOnline: () => void;
  deleteMode: boolean;
  selected: string[];
  onDeleteMode: () => void;
  onToggleSelect: (login: string) => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onInputChange: (val: string) => void;
  onAdd: () => void;
  onToggleAdd: () => void;
  onConnect: () => void;
  showCustomAvatars: boolean;
}

const SORT_LABELS: Record<SortMode, string> = {
  name: "Name",
  level: "Level",
  wallet: "Wallet",
  correction: "Evaluation",
  recent: "Last connected",
};

const SORT_MODES: SortMode[] = [
  "name",
  "level",
  "wallet",
  "correction",
  "recent",
];

const svgIcon = (raw: string, size = 16) =>
  raw.replace("<svg", `<svg width="${size}" height="${size}"`);

function renderSortControl(
  current: SortMode,
  dir: SortDir,
  primaryColor: string,
  primaryContent: string,
  onChange: (mode: SortMode, dir: SortDir) => void,
) {
  return html`
    <div class="join join-horizontal w-full" data-tip="Sort by">
      ${SORT_MODES.map(
        (m) => html`
          <button
            type="button"
            class="btn btn-sm join-item flex-1 px-0 min-w-7"
            style="height:2rem;${current === m
              ? `background-color:${primaryColor};border-color:${primaryColor};color:${primaryContent};`
              : ""}"
            data-tip="${SORT_LABELS[m]}${current === m
              ? ` (${dir === "asc" ? "ascending" : "descending"})`
              : ""}"
            @click="${() =>
              onChange(
                m,
                current === m
                  ? dir === "asc"
                    ? "desc"
                    : "asc"
                  : SORT_DEFAULTS[m],
              )}"
          >
            <span
              class="w-5 h-5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(
                svgIcon(
                  sortModeIcon(m, current === m ? dir : SORT_DEFAULTS[m]),
                ),
              )}</span
            >
          </button>
        `,
      )}
    </div>
  `;
}

function renderCacheChip(state: WidgetState): unknown {
  // Match the neighbouring toolbar buttons (`btn btn-sm`, 1.875rem tall) so the
  // chip doesn't look like a stray pill next to them. It doubles as a refresh
  // button: the freshness label is the natural place to ask for live data.
  const base = "btn btn-sm shrink-0 px-2.5 gap-1.5 normal-case";
  const disabled = state.notConnected || state.needsReconnect;
  const refresh = () => {
    if (!state.loading) state.onRefresh();
  };

  if (state.loading) {
    return html`<button
      type="button"
      class="${base} btn-ghost border-base-content/20 cursor-default"
      style="height:1.875rem;"
      aria-live="polite"
      aria-label="Refreshing friends"
      disabled
    >
      Refreshing…
    </button>`;
  }
  if (!state.lastFetch) return "";
  const age = Date.now() - state.lastFetch;
  if (age < 60_000) {
    return html`<button
      type="button"
      class="${base} btn-success"
      style="height:1.875rem;"
      aria-live="polite"
      data-tip="Live data — click to refresh"
      aria-label="Refresh friends"
      ?disabled="${disabled}"
      @click="${refresh}"
    >
      Live
    </button>`;
  }
  const stale = age >= STALE_ONLINE_MS;
  const ago = formatTimeAgo(state.lastFetch);
  return html`<button
    type="button"
    class="${base} btn-warning"
    style="height:1.875rem;"
    aria-live="polite"
    data-tip="${stale
      ? "Showing cached friends — click for live status"
      : `Updated ${ago} — click to refresh`}"
    aria-label="Refresh friends"
    ?disabled="${disabled}"
    @click="${refresh}"
  >
    ${stale ? "Cached" : `Updated ${ago}`}
  </button>`;
}

function renderWidget(state: WidgetState) {
  const onlineCount = state.friends.filter((f) => f.isOnline).length;
  const staleSnapshot =
    !!state.lastFetch && Date.now() - state.lastFetch >= STALE_ONLINE_MS;
  const visible = state.onlineOnly
    ? state.friends.filter((f) => f.isOnline)
    : state.friends;
  const sorted = sortFriends(visible, state.sortBy, state.sortDir);
  const preset = THEMES[state.theme] ?? THEMES["dark"];
  const primaryColor = `hsl(${preset.primary})`;
  const primaryContent = `hsl(${preset.primaryForeground})`;

  return html`
    <style>
      :host {
        display: block;
      }

      @keyframes rainbow-shift {
        from {
          background-position: 200% 0;
        }
        to {
          background-position: 0% 0;
        }
      }

      .badge-rainbow {
        background: linear-gradient(
          90deg,
          #ff0000,
          #ff7f00,
          #ffeb3b,
          #4caf50,
          #00bcd4,
          #2196f3,
          #3f51b5,
          #9c27b0,
          #e91e63,
          #ff0000
        );
        background-size: 200% 100% !important;
        animation: rainbow-shift 5s linear infinite !important;
        border: none !important;
        color: white !important;
        text-shadow: 0px 1px 2px rgba(0, 0, 0, 0.2);
      }

      @media (prefers-reduced-motion: reduce) {
        .badge-rainbow {
          animation: none !important;
        }
      }

      .medal-glow-gold,
      .medal-glow-silver,
      .medal-glow-bronze {
        box-sizing: content-box;
        border-width: 3px;
        border-style: solid;
        border-radius: 9999px;
      }
      .medal-glow-gold {
        --ft-medal-color: #ffd700;
        border-color: #ffd700;
        box-shadow:
          0 0 6px 2px rgba(255, 215, 0, 0.85),
          0 0 22px 8px rgba(255, 215, 0, 0.35);
      }
      .medal-glow-silver {
        --ft-medal-color: #d1d5da;
        border-color: #d1d5da;
        box-shadow:
          0 0 6px 2px rgba(209, 213, 218, 0.85),
          0 0 22px 8px rgba(209, 213, 218, 0.32);
      }
      .medal-glow-bronze {
        --ft-medal-color: #cd7f32;
        border-color: #cd7f32;
        box-shadow:
          0 0 6px 2px rgba(205, 127, 50, 0.85),
          0 0 22px 8px rgba(205, 127, 50, 0.32);
      }

      .friends-list .list-row [data-ft-level-badge] {
        border: 3px solid
          var(
            --ft-medal-color,
            color-mix(in oklab, var(--color-primary) 55%, transparent)
          );
      }

      .no-scrollbar {
        scrollbar-width: none;
      }
      .no-scrollbar::-webkit-scrollbar {
        display: none;
      }

      .friends-fab {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9999;
      }

      .friends-fab .btn-circle {
        width: clamp(48px, 6vw, 72px) !important;
        height: clamp(48px, 6vw, 72px) !important;
        min-width: unset !important;
      }

      .friends-fab .swap {
        width: 30px;
        height: 30px;
      }

      .friends-fab .swap > * {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .friends-fab .swap-off svg {
        width: 100%;
        height: 100%;
      }

      .friends-dropdown {
        position: fixed;
        overscroll-behavior: contain;
        bottom: calc(clamp(48px, 6vw, 72px) + 32px);
        right: 24px;
        z-index: 9998;
        width: var(--ft-friends-width, min(440px, calc(100vw - 48px)));
        max-width: calc(100vw - 48px);
        border: 2px solid
          color-mix(in oklab, var(--color-primary) 42%, var(--color-base-300));
        max-height: min(640px, calc(100dvh - (clamp(48px, 6vw, 72px) + 96px)));
        display: flex;
        flex-direction: column;
        transform-origin: bottom right;
        transition:
          opacity 0.15s ease,
          transform 0.15s ease;
      }

      .friends-dropdown.closed {
        opacity: 0;
        pointer-events: none;
        transform: scale(0.95) translateY(8px);
      }

      .friends-list-wrap {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }

      .friends-list {
        overflow-y: auto;
        overscroll-behavior: contain;
        flex: 1;
        scrollbar-width: thin;
        scrollbar-gutter: stable;
        padding-bottom: calc(4rem + 1.875rem + 0.5rem);
      }

      .friends-footer {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 40;
        padding: 0.25rem 0.75rem 0.75rem;
        pointer-events: none;
      }

      .friends-footer > * {
        pointer-events: auto;
      }

      .friends-cache-chip {
        position: absolute;
        left: 0.75rem;
        bottom: 4rem;
        z-index: 30;
      }

      .friends-actions {
        position: absolute;
        right: 0.75rem;
        bottom: 4rem;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 0.5rem;
        padding: 0.5rem;
        border-radius: 0.75rem;
        background: var(--color-base-100);
        border: 1px solid
          color-mix(in oklab, var(--color-base-content) 10%, transparent);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
        z-index: 30;
      }

      .friends-add-expand {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition:
          opacity 0.15s ease,
          transform 0.15s ease;
      }

      .friends-delete-bar {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .friends-toolbar-card,
      .friends-toolbar-side {
        border: 2px solid
          color-mix(in oklab, var(--color-primary) 42%, var(--color-base-300));
      }

      .friends-toolbar-side {
        background-color: var(--color-base-100);
      }

      .friends-toolbar-side.join-item + .friends-toolbar-side.join-item {
        border-left-width: 0;
      }

      .friends-toolbar-side.is-live {
        border-color: color-mix(
          in oklab,
          var(--color-success) 55%,
          var(--color-base-300)
        );
        background-color: color-mix(
          in oklab,
          var(--color-success) 15%,
          var(--color-base-100)
        );
        color: color-mix(
          in oklab,
          var(--color-success) 75%,
          var(--color-base-content)
        );
      }

      .friends-toolbar-side.is-primary {
        border-color: var(--color-primary);
        background-color: var(--color-primary);
        color: var(--color-primary-content);
      }

      .friends-online-btn {
        border: 1px solid
          color-mix(in oklab, var(--color-base-content) 25%, transparent);
      }

      .friends-online-btn[aria-pressed="true"] {
        border-color: color-mix(
          in oklab,
          var(--color-success) 55%,
          transparent
        );
      }

      .friends-list .list {
        gap: 0.5rem;
        padding: 0.5rem 0.5rem 0;
      }

      .friends-list .list-row {
        padding: 0.75rem;
        grid-template-columns: 3.5rem minmax(0, 1fr);
        grid-template-rows: repeat(3, auto);
        min-width: 0;
        column-gap: 0.75rem;
        row-gap: 0.25rem;
        align-items: stretch;
        border: 1px solid
          color-mix(in oklab, var(--color-base-content) 12%, transparent);
        border-radius: 0.9rem;
        background-color: color-mix(
          in oklab,
          var(--color-base-200) 65%,
          transparent
        );
      }
      .friends-list .list-row:has([data-ft-delete-col]) {
        grid-template-columns: 3.5rem minmax(0, 1fr) auto;
      }
      .friends-list .list-row[class*="bg-base-200"] {
        border-color: color-mix(
          in oklab,
          var(--color-primary) 40%,
          transparent
        );
        background-color: color-mix(
          in oklab,
          var(--color-primary) 10%,
          transparent
        );
      }

      .friends-list .list > :not(:last-child).list-row:after {
        display: none;
      }

      .friends-list .list-row [data-ft-avatar-col] {
        grid-column: 1;
        grid-row: 1 / 3;
        align-self: center;
      }

      .friends-list .list-row [data-ft-info] {
        display: contents;
      }

      .friends-list .list-row [data-ft-row="name"] {
        grid-column: 2;
        grid-row: 1;
      }

      .friends-list .list-row [data-ft-row="meta"] {
        grid-column: 2;
        grid-row: 2;
        flex-wrap: nowrap;
        align-items: center;
        gap: 0.375rem 0.5rem;
      }
      .friends-list .list-row [data-ft-row="meta"][data-ft-meta-wrap] {
        flex-wrap: wrap;
      }
      .friends-list .list-row [data-ft-row="meta"] > .badge {
        flex: 1 0 auto;
        justify-content: center;
        max-width: 100%;
        white-space: nowrap;
      }

      /* The badge row starts in the first column under the avatar; every
         badge grows to fill the available line width. */
      .friends-list .list-row [data-ft-badges] {
        grid-column: 1 / -1;
        grid-row: 3;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-start;
        gap: 0.375rem 0.5rem;
        min-width: 0;
      }
      .friends-list .list-row:has([data-ft-delete-col]) [data-ft-badges] {
        grid-column: 1 / 3;
      }
      .friends-list .list-row [data-ft-points] {
        display: contents;
      }
      .friends-list .list-row [data-ft-badges] .badge {
        flex: 1 0 auto;
        justify-content: center;
        white-space: nowrap;
      }
      .friends-list .list-row [data-ft-level-badge] {
        flex-direction: row;
        gap: 0.25rem;
        line-height: 1.1;
        white-space: nowrap;
        width: max-content;
        padding-inline: 0.5rem;
      }

      .friends-list .list-row [data-ft-delete-col] {
        grid-column: 3;
        grid-row: 1 / 4;
        align-self: center;
      }

      @media (max-width: 520px) {
        .friends-dropdown {
          right: 12px;
          left: 12px;
          width: auto;
          max-width: none;
          bottom: calc(clamp(48px, 6vw, 72px) + 20px);
          max-height: calc(100dvh - (clamp(48px, 6vw, 72px) + 48px));
          border-radius: 1.25rem;
          transform-origin: bottom center;
        }

        .friends-fab {
          right: 16px;
          bottom: 16px;
        }

        .friends-list .list {
          gap: 0.5rem;
        }

        .friends-list .list-row [data-ft-avatar-col] .w-14 {
          width: 3rem;
          height: 3rem;
        }
      }

      @media (max-width: 380px) {
        .friends-list .list-row .badge-md {
          font-size: 0.625rem;
          padding: 0.125rem 0.5rem;
        }
      }

      /* Rail mode (Better Intra sidebar tools): no FAB; the panel opens next
         to the sidebar instead of the bottom-right corner. */
      :host([data-ft-rail]) .friends-fab {
        display: none !important;
      }
      :host([data-ft-rail]) .friends-dropdown {
        top: auto;
        bottom: calc(100dvh - var(--ft-friends-btn-bottom, 100dvh));
        left: calc(var(--ft-rail-w, 80px) + 12px);
        right: auto;
        width: var(
          --ft-friends-width,
          min(440px, calc(100vw - var(--ft-rail-w, 80px) - 24px))
        );
        max-width: none;
        height: auto;
        max-height: min(
          640px,
          calc(var(--ft-friends-btn-bottom, 100dvh) - 12px)
        );
        transform-origin: left bottom;
      }
      :host([data-ft-rail]) .friends-dropdown.closed {
        transform: scale(0.96) translateX(-8px);
      }
      /* Keep the bottom toolbar controls compact inside the rail panel. */
      :host([data-ft-rail]) .friends-footer {
        padding: 0.25rem 0.75rem 0.5rem;
        gap: 0.375rem;
      }
      :host([data-ft-rail]) .friends-toolbar-card {
        padding: 0.375rem;
        gap: 0.375rem;
      }
      :host([data-ft-rail]) .friends-toolbar-card .btn {
        padding-inline: 0.375rem;
      }
      :host([data-ft-rail]) .friends-toolbar-card .join .btn {
        min-width: 1.5rem;
        padding-inline: 0.25rem;
      }

      :host([data-ft-rail]) .friends-list .list {
        gap: 0.5rem;
      }
      :host([data-ft-rail]) .friends-list .list-row {
        grid-template-columns: 3rem minmax(0, 1fr);
        padding: 0.65rem;
      }
      :host([data-ft-rail]) .friends-list .list-row:has([data-ft-delete-col]) {
        grid-template-columns: 3rem minmax(0, 1fr) auto;
      }
      :host([data-ft-rail]) .friends-list .list-row [data-ft-row="meta"] {
        gap: 0.375rem 0.5rem;
      }
      :host([data-ft-rail]) .friends-list .list-row [data-ft-row="meta"] .badge {
        max-width: 100%;
        padding-inline: 0.45rem;
      }
      :host([data-ft-rail]) .friends-list .list-row [data-ft-badges] .badge {
        gap: 0.25rem;
        padding-inline: 0.35rem;
      }
      :host([data-ft-rail]) .friends-list .list-row [data-ft-avatar-col] .w-14 {
        width: 3rem;
        height: 3rem;
      }
      @media (max-width: 720px) {
        :host([data-ft-rail]) .friends-dropdown {
          top: 8px;
          bottom: 8px;
          left: 8px;
          right: 8px;
          width: auto;
          max-width: none;
          height: auto;
          max-height: none;
          border-radius: 1.25rem;
          transform-origin: center;
        }
      }
    </style>

    <div data-theme="${state.theme}">
      <!-- FAB -->
      <div class="friends-fab">
        <div class="indicator">
          ${onlineCount > 0 && !state.needsReconnect
            ? html`<span
                class="indicator-item badge badge-success badge-sm font-bold font-mono min-w-6 px-1.5"
                >${onlineCount}</span
              >`
            : ""}
          <button
            type="button"
            class="btn btn-circle btn-lg ${state.needsReconnect
              ? "btn-error"
              : "btn-primary"} shadow-xl"
            @click="${state.needsReconnect ? state.onConnect : state.onToggle}"
            data-tip="${state.needsReconnect
              ? "Token expired — reconnect"
              : state.open
                ? "Close"
                : "Friends"}"
          >
            ${state.needsReconnect
              ? html`<div class="swap">
                  <span
                    class="swap-on flex items-center justify-center w-8 h-8 [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                    >${unsafeHTML(WARNING_SVG)}</span
                  >
                  <span
                    class="swap-off flex items-center justify-center w-8 h-8 [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                    >${unsafeHTML(WARNING_SVG)}</span
                  >
                </div>`
              : html`
                  <div class="swap ${state.open ? "swap-active" : ""}">
                    <span class="swap-on text-3xl">✕</span>
                    <span
                      class="swap-off flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                      >${unsafeHTML(FRIENDS_SVG)}</span
                    >
                  </div>
                `}
          </button>
        </div>
      </div>

      <!-- Dropdown -->
      <div
        class="friends-dropdown card card-border bg-base-100 shadow-xl ${state.open
          ? ""
          : "closed"}"
      >
        <!-- Friend list + floating actions -->
        <div class="friends-list-wrap">
          <div class="friends-list">
            ${state.notConnected
              ? html`<div
                  class="flex flex-col items-center gap-4 py-12 px-6 text-center"
                >
                  <span
                    class="w-16 h-16 opacity-40 mb-2 [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                    >${unsafeHTML(FRIENDS_SVG)}</span
                  >
                  <p class="opacity-50 max-w-88">
                    See who's online, track levels, wallets, and correction
                    points for your 42 friends at a glance.
                  </p>
                  <button
                    type="button"
                    class="btn bg-[#00babc] text-white border-none hover:bg-[#1fd2d4] flex items-center justify-center gap-3 mt-2"
                    style="height:3rem; min-width:15rem; font-size:1rem;"
                    @click="${state.onConnect}"
                  >
                    <span class="font-bold tracking-wide">Connect with</span>
                    <span
                      class="size-8 flex items-center justify-center [&_polygon]:fill-current"
                    >
                      ${unsafeHTML(FORTY_TWO_SVG)}
                    </span>
                  </button>
                </div>`
              : state.needsReconnect
                ? html`<div
                    class="flex flex-col items-center gap-3 py-12 px-6 text-center"
                  >
                    <span class="text-lg font-bold opacity-60"
                      >Session expired</span
                    >
                    <p class="text-sm opacity-50">Please reconnect.</p>
                    <button
                      type="button"
                      class="btn btn-primary btn-sm font-bold mt-2"
                      @click="${state.onConnect}"
                    >
                      Reconnect
                    </button>
                  </div>`
                : state.loading && state.friends.length === 0
                  ? html`<div class="flex justify-center py-12">
                      <span class="loading loading-spinner loading-md"></span>
                    </div>`
                  : state.loadError && state.friends.length === 0
                    ? renderLoadError(state.onRefresh)
                    : state.friends.length === 0
                      ? renderEmpty()
                      : sorted.length === 0
                        ? html`<div
                            class="flex flex-col items-center gap-2 py-16 opacity-40"
                          >
                            <span
                              class="w-16 h-16 [&>svg]:w-full [&>svg]:h-full [&>svg]:stroke-current"
                              >${unsafeHTML(GHOST_SVG)}</span
                            >
                            <p class="text-sm font-bold">No friends online</p>
                            <p class="text-xs">
                              Turn off the online filter to see everyone
                            </p>
                          </div>`
                        : html`<ul class="list text-base-content">
                            ${sorted.map(
                              (f, i) =>
                                html`<li
                                  class="list-row group ${state.selected.includes(
                                    f.login,
                                  )
                                    ? "bg-base-200/50"
                                    : ""}"
                                >
                                  ${renderFriendRow(
                                    f,
                                    state.sortBy === "level" &&
                                      state.sortDir === "desc"
                                      ? i
                                      : -1,
                                    state.showCustomAvatars,
                                    state.deleteMode,
                                    state.selected.includes(f.login),
                                    state.onToggleSelect,
                                    !!state.lastFetch &&
                                      Date.now() - state.lastFetch >=
                                        STALE_ONLINE_MS,
                                  )}
                                </li>`,
                            )}
                          </ul>`}
          </div>

          <!-- Snapshot freshness, bottom-left -->
          ${(state.lastFetch || state.loading) &&
          !state.deleteMode &&
          !state.addOpen
            ? html`<div class="friends-cache-chip">
                ${renderCacheChip(state)}
              </div>`
            : ""}

          <!-- Floating actions (add / delete, only when connected) -->
          ${!state.notConnected &&
          !state.needsReconnect &&
          (state.deleteMode || state.addOpen || state.addError)
            ? html`<div class="friends-actions">
                ${state.deleteMode
                  ? html`<div class="friends-delete-bar">
                      <span
                        class="badge badge-error badge-md font-bold font-mono shrink-0"
                        style="border:3px solid color-mix(in oklab, var(--color-error) 55%, transparent);border-radius:0.75rem;height:auto;padding-block:0.15rem;font-weight:600;"
                        >${state.selected.length} selected</span
                      >
                      <button
                        type="button"
                        class="btn btn-sm btn-error flex-1 font-bold"
                        @click="${state.onConfirmDelete}"
                        ?disabled="${state.selected.length === 0}"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm btn-ghost"
                        @click="${state.onCancelDelete}"
                      >
                        Cancel
                      </button>
                    </div>`
                  : html`<div class="flex flex-col items-end gap-2">
                      ${state.addError
                        ? html`<p class="text-error text-sm px-0.5">
                            ${state.addError}
                          </p>`
                        : ""}
                      <div
                        class="friends-add-expand ${state.addOpen
                          ? ""
                          : "closed"}"
                      >
                        ${state.addOpen
                          ? html`<button
                              type="button"
                              class="btn btn-circle btn-md btn-error"
                              data-tip="Delete friend"
                              @click="${state.onDeleteMode}"
                              ?disabled="${state.friends.length === 0}"
                              aria-label="Delete friends"
                            >
                              <span
                                class="w-5 h-5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                                >${unsafeHTML(svgIcon(TRASH_SVG))}</span
                              >
                            </button>`
                          : ""}
                        ${state.addOpen
                          ? html`<input
                              type="text"
                              class="input input-primary input-sm"
                              placeholder="Login..."
                              .value="${state.addInput}"
                              @input="${(e: Event) =>
                                state.onInputChange(
                                  (e.target as HTMLInputElement).value,
                                )}"
                              @keydown="${(e: KeyboardEvent) => {
                                if (e.key === "Enter") state.onAdd();
                                if (e.key === "Escape") state.onToggleAdd();
                              }}"
                              ?disabled="${state.addLoading}"
                            />`
                          : ""}
                        ${state.addOpen
                          ? html`<button
                              type="button"
                              class="btn btn-sm btn-primary font-bold ${state.addLoading
                                ? "loading"
                                : ""}"
                              @click="${state.onAdd}"
                              ?disabled="${state.addLoading ||
                              !state.addInput.trim()}"
                            >
                              ${state.addLoading ? "" : "Add"}
                            </button>`
                          : ""}
                        ${state.addOpen
                          ? html`<button
                              type="button"
                              class="btn btn-circle btn-md btn-ghost"
                              @click="${state.onToggleAdd}"
                              aria-label="Close"
                            >
                              <span class="text-lg leading-none">✕</span>
                            </button>`
                          : ""}
                      </div>
                    </div>`}
              </div>`
            : ""}
        </div>

        <!-- Bottom toolbar (matches the PWA friends toolbar) -->
        ${!state.notConnected && !state.needsReconnect
          ? html`<div
              class="friends-footer flex gap-2 px-3 pt-1 pb-3 shrink-0"
            >
              <div
                class="friends-toolbar-card flex flex-1 min-w-0 items-center justify-between gap-2 rounded-xl bg-base-200 p-1.5 shadow-lg"
              >
                <button
                  type="button"
                  class="friends-online-btn btn btn-sm shrink-0 gap-1.5 border ${state.onlineOnly
                    ? "btn-success"
                    : "btn-ghost border-base-content/20"}"
                  data-tip="${onlineCount} of ${state.friends
                    .length} friend${state.friends.length === 1
                    ? ""
                    : "s"} online — ${state.onlineOnly
                    ? "showing online users only (click to show all)"
                    : "show only online users"}"
                  aria-pressed="${state.onlineOnly}"
                  aria-label="Show only online friends"
                  @click="${state.onToggleOnline}"
                >
                  <span class="inline-flex items-center gap-1 tabular-nums">
                    <span class="text-sm font-bold">${onlineCount}</span>
                    <span class="text-xs font-semibold opacity-60">/</span>
                    <span class="text-xs font-semibold opacity-60"
                      >${state.friends.length}</span
                    >
                  </span>
                  <span class="text-xs font-semibold">online</span>
                  <span
                    class="w-4 h-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                    >${unsafeHTML(svgIcon(GLOBE_SVG))}</span
                  >
                </button>
                <div class="flex min-w-0 flex-1 items-center gap-1">
                  <div class="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
                    ${renderSortControl(
                      state.sortBy,
                      state.sortDir,
                      primaryColor,
                      primaryContent,
                      state.onSortChange,
                    )}
                  </div>
                </div>
              </div>
              <div
                class="join join-horizontal shrink-0 self-center rounded-xl shadow-lg"
              >
                ${!state.deleteMode
                  ? html`<button
                      type="button"
                      class="friends-toolbar-side is-primary btn btn-square join-item size-11 p-0"
                      data-tip="Add / delete friend"
                      aria-label="Add friend"
                      @click="${state.onToggleAdd}"
                    >
                      <span
                        class="w-5 h-5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                        >${unsafeHTML(svgIcon(PLUS_SVG))}</span
                      >
                    </button>`
                  : ""}
                <button
                  type="button"
                  class="friends-toolbar-side btn btn-square join-item size-11 p-0 ${state
                    .loading
                    ? "loading"
                    : ""} ${state.lastFetch &&
                  Date.now() - state.lastFetch < 60000
                    ? "is-live"
                    : ""}"
                  data-tip="${state.lastFetch
                    ? `${staleSnapshot ? "Showing cached data" : "Updated"} ${formatTimeAgo(state.lastFetch)}${staleSnapshot ? " — click to refresh" : ""}`
                    : "Not yet updated"}"
                  aria-label="${staleSnapshot
                    ? "Showing cached friends — refresh"
                    : "Refresh friends"}"
                  @click="${state.onRefresh}"
                >
                  <div class="swap ${state.loading ? "swap-active" : ""}">
                    <span
                      class="swap-on loading loading-spinner loading-xs"
                    ></span>
                    <span
                      class="swap-off w-4 h-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current"
                      >${unsafeHTML(svgIcon(RELOAD_SVG))}</span
                    >
                  </div>
                </button>
              </div>
            </div>`
          : ""}
      </div>
    </div>
  `;
}

let _host: HTMLElement | null = null;
let _shadow: ShadowRoot | null = null;
let _state: WidgetState | null = null;
let _railMode = false;
let _lastNotifiedOpen = false;
let _lastOnlineCount = 0;
let _injecting: Promise<void> | null = null;
let _friendsResizeObserver: ResizeObserver | null = null;

/**
 * Keep the dialog at its fixed width regardless of the visible rows; only
 * allow the meta badge row to wrap when a friend's badges don't fit.
 */
function fitFriendsDialog(): void {
  if (!_shadow) return;
  const dropdown = _shadow.querySelector<HTMLElement>(".friends-dropdown");
  if (!dropdown) return;
  dropdown.style.removeProperty("--ft-friends-width");
  // Use layout widths, not getBoundingClientRect(): while the panel is closed
  // or animating open it is scaled, which shrinks transformed measurements.
  const baseWidth = parseFloat(getComputedStyle(dropdown).width);
  if (!(baseWidth > 0)) return;
  const scale = dropdown.getBoundingClientRect().width / baseWidth || 1;
  for (const row of _shadow.querySelectorAll<HTMLElement>(
    ".friends-list .list-row",
  )) {
    const meta = row.querySelector<HTMLElement>('[data-ft-row="meta"]');
    if (!meta) continue;
    meta.removeAttribute("data-ft-meta-wrap");
    const children = Array.from(meta.children) as HTMLElement[];
    if (children.length === 0) continue;
    const colWidth = parseFloat(getComputedStyle(meta).width);
    const gap = parseFloat(getComputedStyle(meta).columnGap) || 0;
    let natural = gap * (children.length - 1);
    for (const child of children) {
      natural += child.getBoundingClientRect().width / scale;
    }
    if (natural > colWidth + 0.5) {
      meta.setAttribute("data-ft-meta-wrap", "");
    }
  }
}

function syncFriendsResizeObserver(): void {
  if (typeof ResizeObserver === "undefined" || !_shadow) return;
  const dropdown = _shadow.querySelector<HTMLElement>(".friends-dropdown");
  if (!dropdown) return;
  if (!_friendsResizeObserver) {
    _friendsResizeObserver = new ResizeObserver(() => fitFriendsDialog());
  }
  _friendsResizeObserver.disconnect();
  _friendsResizeObserver.observe(dropdown);
}

function renderWidgetUI() {
  if (_state && _shadow) {
    render(renderWidget(_state), _shadow);
    adoptShadowStyles(_shadow);
    fitFriendsDialog();
    syncFriendsResizeObserver();
    if (_state.open !== _lastNotifiedOpen) {
      _lastNotifiedOpen = _state.open;
      document.dispatchEvent(
        new CustomEvent("ft-friends-open", { detail: _state.open }),
      );
    }
    const online = _state.friends.filter((friend) => friend.isOnline).length;
    if (online !== _lastOnlineCount) {
      _lastOnlineCount = online;
      document.dispatchEvent(
        new CustomEvent("ft-friends-count", { detail: online }),
      );
    }
  }
}

export function injectFriendsWidget(): Promise<void> {
  if (_injecting) return _injecting;
  if (_host && _state) return Promise.resolve();
  _injecting = doInjectFriendsWidget().finally(() => {
    _injecting = null;
  });
  return _injecting;
}

async function doInjectFriendsWidget() {
  const settings = await getConfigMany([
    "SHOW_FRIENDS_WIDGET",
    "CLUSTERS_CAMPUS",
    "CLOUD_TOKEN",
    "CLOUD_AUTH_FAILED",
    "PROFILE_THEME_PRESET",
    "FRIENDS_SORT_MODE",
    "FRIENDS_SORT_DIR",
    "FRIENDS_ONLINE_ONLY",
    "SHOW_CUSTOM_AVATARS_IN_FRIENDS",
  ] as const);
  if (!settings.SHOW_FRIENDS_WIDGET) return;

  if (CLUSTERS.length === 0) {
    await getClusterData(settings.CLUSTERS_CAMPUS);
  }

  _host = document.createElement("div");
  _host.id = HOST_ID;
  _host.toggleAttribute("data-ft-rail", _railMode);
  document.body.appendChild(_host);
  _shadow = _host.attachShadow({ mode: "open" });
  bindTooltips(_shadow, getIsLight);

  const token = settings.CLOUD_TOKEN;
  const authFailed = !!settings.CLOUD_AUTH_FAILED;

  const effectiveTheme = await getEffectiveTheme();
  const presetKey = settings.PROFILE_THEME_PRESET;
  const daisyTheme =
    presetKey !== "dark" && presetKey !== "light"
      ? presetKey
      : effectiveTheme === "light"
        ? "light"
        : "dark";

  const storedSort = settings.FRIENDS_SORT_MODE;
  const sortBy: SortMode = SORT_MODES.includes(storedSort)
    ? storedSort
    : "level";
  const storedDir = settings.FRIENDS_SORT_DIR;
  const sortDir: SortDir = storedDir === "asc" ? "asc" : "desc";

  _state = {
    open: false,
    loading: false,
    loadError: false,
    friends: [],
    sortBy,
    sortDir,
    onlineOnly: settings.FRIENDS_ONLINE_ONLY,
    addInput: "",
    addLoading: false,
    addError: "",
    addOpen: false,
    lastFetch: null,
    theme: daisyTheme,
    needsReconnect: !!token && authFailed,
    notConnected: !token,
    deleteMode: false,
    selected: [],
    showCustomAvatars: settings.SHOW_CUSTOM_AVATARS_IN_FRIENDS,
    onToggle: () => {
      if (!_state) return;
      _state.open = !_state.open;
      if (!_state.open) {
        _state.deleteMode = false;
        _state.selected = [];
        _state.addOpen = false;
      }
      renderWidgetUI();
    },
    onRefresh: async () => {
      if (!_state || _state.notConnected) return;
      _state.loading = true;
      _state.loadError = false;
      renderWidgetUI();
      const list = await getFriendsList();
      const friends = await fetchFriendsData(list, { force: true });
      if (!_state) return;
      // The cache timestamp only advances on a successful fetch, so a failed
      // refresh keeps the "cached" label instead of pretending to be live.
      const cache = await readFriendsCache();
      _state.friends = friends;
      _state.loadError = list.length > 0 && friends.length === 0;
      _state.lastFetch =
        cache && friends.length > 0 ? cache.timestamp : Date.now();
      _state.loading = false;
      if (_state.needsReconnect) {
        _state.needsReconnect = !!(await getConfig("CLOUD_AUTH_FAILED"));
      }
      renderWidgetUI();
    },
    onSortChange: (mode: SortMode, dir: SortDir) => {
      if (!_state) return;
      _state.sortBy = mode;
      _state.sortDir = dir;
      chrome.storage.local.set({
        FRIENDS_SORT_MODE: mode,
        FRIENDS_SORT_DIR: dir,
      });
      renderWidgetUI();
    },
    onToggleOnline: () => {
      if (!_state) return;
      _state.onlineOnly = !_state.onlineOnly;
      chrome.storage.local.set({ FRIENDS_ONLINE_ONLY: _state.onlineOnly });
      renderWidgetUI();
    },
    onDeleteMode: () => {
      if (!_state) return;
      _state.deleteMode = !_state.deleteMode;
      _state.selected = [];
      _state.addOpen = false;
      renderWidgetUI();
    },
    onToggleSelect: (login: string) => {
      if (!_state) return;
      const idx = _state.selected.indexOf(login);
      if (idx >= 0) _state.selected.splice(idx, 1);
      else _state.selected.push(login);
      renderWidgetUI();
    },
    onConfirmDelete: async () => {
      if (!_state || _state.selected.length === 0) return;
      const n = _state.selected.length;
      if (
        !confirm(
          `Remove ${n} friend${n === 1 ? "" : "s"} from your friends list?`,
        )
      )
        return;
      for (const login of _state.selected) {
        await removeFriend(login);
      }
      const removed = new Set(_state.selected);
      _state.friends = _state.friends.filter((f) => !removed.has(f.login));
      _state.loadError = false;
      _state.deleteMode = false;
      _state.selected = [];
      renderWidgetUI();
      void syncFriendsList(await getFriendsList());
    },
    onCancelDelete: () => {
      if (!_state) return;
      _state.deleteMode = false;
      _state.selected = [];
      renderWidgetUI();
    },
    onInputChange: (val: string) => {
      if (!_state) return;
      _state.addInput = val;
      _state.addError = "";
      renderWidgetUI();
    },
    onAdd: async () => {
      if (!_state || _state.notConnected) return;
      const login = _state.addInput.trim().toLowerCase();
      if (!login) return;

      _state.addLoading = true;
      _state.addError = "";
      renderWidgetUI();

      if (await isFriend(login)) {
        _state.addError = "Already in your list.";
        _state.addLoading = false;
        renderWidgetUI();
        return;
      }

      await addFriend(login);

      const fresh = await fetchFriendsData([login]);
      if (_state.needsReconnect) {
        _state.needsReconnect = !!(await getConfig("CLOUD_AUTH_FAILED"));
      }
      if (fresh.length === 0) {
        await removeFriend(login);
        _state.addError = "User not found.";
        _state.addLoading = false;
        renderWidgetUI();
        return;
      }

      _state.friends = [..._state.friends, ...fresh];
      _state.lastFetch = Date.now();
      _state.addInput = "";
      _state.addLoading = false;
      clearFriendsCache();
      renderWidgetUI();
      void syncFriendsList(await getFriendsList());
      _shadow?.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
    },
    onToggleAdd: () => {
      if (!_state) return;
      _state.addOpen = !_state.addOpen;
      if (_state.addOpen) {
        _state.deleteMode = false;
        _state.addError = "";
      } else {
        _state.addInput = "";
        _state.addError = "";
      }
      renderWidgetUI();
      if (_state.addOpen) {
        _shadow?.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
      }
    },
    onConnect: () => {
      loginWith42(async () => {
        if (_state) _state.needsReconnect = false;
        await clearAuthFailed();
        window.location.reload();
      });
    },
  };

  renderWidgetUI();

  if (!_state.notConnected && !_state.needsReconnect) {
    // Show whatever is cached first (any age), then revalidate only when the
    // snapshot is older than the auto-refresh window.
    const cached = await readFriendsCache();
    if (cached && cached.data.length > 0) {
      _state.friends = cached.data;
      _state.lastFetch = cached.timestamp;
      renderWidgetUI();
    }
    const staleSnapshot =
      !cached || Date.now() - cached.timestamp >= AUTO_REFRESH_MS;
    if (staleSnapshot) {
      await _state.onRefresh();
    }
  }

  renderWidgetUI();

  const closeOnOutsideClick = (e: Event) => {
    if (!_state || !_state.open) return;
    const path = e.composedPath();
    if (path.includes(_host!)) return;
    const tourHost = document.getElementById("profile-v2-tour-host");
    if (tourHost && path.includes(tourHost)) return;
    // The sidebar's Friends button toggles the panel itself.
    if (
      path.some(
        (node) =>
          node instanceof HTMLElement && node.matches("[data-ft-friends-toggle]"),
      )
    ) {
      return;
    }
    _state.open = false;
    _state.deleteMode = false;
    _state.selected = [];
    _state.addOpen = false;
    renderWidgetUI();
  };
  document.addEventListener("click", closeOnOutsideClick);

  // Never scroll the page behind the popup: wheel events inside it are
  // swallowed unless an inner scrollable area can still move that way.
  _shadow.addEventListener(
    "wheel",
    (event) => {
      const e = event as WheelEvent;
      if (!_state?.open) return;
      const dropdown = _shadow?.querySelector<HTMLElement>(
        ".friends-dropdown",
      );
      if (!dropdown) return;
      const path = e.composedPath();
      if (!path.includes(dropdown)) return;
      let scrollable: HTMLElement | null = null;
      for (const node of path) {
        if (!(node instanceof HTMLElement)) continue;
        if (!dropdown.contains(node)) break;
        const cs = getComputedStyle(node);
        if (
          /(auto|scroll)/.test(cs.overflowY) &&
          node.scrollHeight > node.clientHeight + 1
        ) {
          scrollable = node;
          break;
        }
      }
      if (!scrollable) {
        e.preventDefault();
        return;
      }
      const atTop = scrollable.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        scrollable.scrollTop + scrollable.clientHeight >=
          scrollable.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      } else {
        e.stopPropagation();
      }
    },
    { passive: false },
  );
}

/** Sidebar tools: move the widget out of the way (no FAB) and dock the panel by the rail. */
export function setFriendsWidgetRailMode(on: boolean): void {
  _railMode = on;
  _host?.toggleAttribute("data-ft-rail", on);
  fitFriendsDialog();
}

export function isFriendsWidgetMounted(): boolean {
  return !!_state;
}

const TOUR_FRIENDS: FriendData[] = [
  {
    login: "amelie",
    displayName: "Amélie",
    avatar: "https://cdn2.thecatapi.com/images/c8u.jpg",
    customAvatar: null,
    level: 14.32,
    grade: "Cadet",
    isOnline: true,
    lastSeen: "fu-c1-p1",
    poolLabel: "2024",
    wallet: 980,
    correctionPoints: 42,
    lastOnlineTimestamp: Date.now(),
  },
  {
    login: "bdurand",
    displayName: "Bob Durand",
    avatar: "https://cdn2.thecatapi.com/images/5sp.jpg",
    customAvatar: null,
    level: 7.9,
    grade: "Cadet",
    isOnline: true,
    lastSeen: "fu-c2-p2",
    poolLabel: "2025",
    wallet: 420,
    correctionPoints: 18,
    lastOnlineTimestamp: Date.now(),
  },
  {
    login: "cpetit",
    displayName: "Charlie Petit",
    avatar: "https://cdn2.thecatapi.com/images/17l.jpg",
    customAvatar: null,
    level: 5.67,
    grade: "Cadet",
    isOnline: false,
    lastSeen: null,
    poolLabel: "2025",
    wallet: 260,
    correctionPoints: 9,
    lastOnlineTimestamp: Date.now() - 2 * 3600_000,
  },
];

let tourPreviewBackup: {
  friends: FriendData[];
  lastFetch: number | null;
  notConnected: boolean;
  needsReconnect: boolean;
} | null = null;

export async function openFriendsTourPreview(): Promise<void> {
  await injectFriendsWidget();
  if (!_state) {
    const deadline = Date.now() + 2000;
    while (!_state && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  if (!_state) return;
  setFriendsWidgetRailMode(true);
  if (!tourPreviewBackup) {
    tourPreviewBackup = {
      friends: _state.friends,
      lastFetch: _state.lastFetch,
      notConnected: _state.notConnected,
      needsReconnect: _state.needsReconnect,
    };
  }
  _state.friends = TOUR_FRIENDS;
  _state.lastFetch = Date.now();
  _state.loading = false;
  _state.loadError = false;
  _state.notConnected = false;
  _state.needsReconnect = false;
  renderWidgetUI();
}

export function closeFriendsTourPreview(): void {
  if (!_state || !tourPreviewBackup) return;
  _state.friends = tourPreviewBackup.friends;
  _state.lastFetch = tourPreviewBackup.lastFetch;
  _state.notConnected = tourPreviewBackup.notConnected;
  _state.needsReconnect = tourPreviewBackup.needsReconnect;
  tourPreviewBackup = null;
  if (_state.open) _state.onToggle();
  else renderWidgetUI();
}

/** Open/close the friends panel from outside the widget (the rail button). */
export function setFriendsPanelOpen(open: boolean): void {
  if (!_state) return;
  if (_state.needsReconnect) {
    if (open) _state.onConnect();
    return;
  }
  if (_state.open !== open) _state.onToggle();
}
