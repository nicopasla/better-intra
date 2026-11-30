import { html, TemplateResult } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { getCampusFlag } from "../../profile/campus-flags.ts";
import {
  clusterLabel,
  clusterSelectOptions,
  isOwnCampus,
  type DialogState,
} from "./context";
import CLOCK_SVG from "../../../assets/svg/clock.svg?raw";
import CHEVRON_DOWN_SVG from "../../../assets/svg/chevron-down.svg?raw";
import MAXIMIZE_SVG from "../../../assets/svg/maximize.svg?raw";
import MINIMIZE_SVG from "../../../assets/svg/minimize.svg?raw";
import SETTINGS_SVG from "../../../assets/svg/settings_gear.svg?raw";
import X_SVG from "../../../assets/svg/x.svg?raw";
import FIT_SVG from "../../../assets/svg/fit.svg?raw";
import MINUS_SVG from "../../../assets/svg/minus.svg?raw";
import ZOOM_PLUS_SVG from "../../../assets/svg/zoom-plus.svg?raw";
import BUG_SVG from "../../../assets/svg/bug.svg?raw";
import CIRCLE_QUESTION_SVG from "../../../assets/svg/circle-question-mark.svg?raw";

const LEGEND_SWATCHES = [
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M5 5 19 19 M19 5 5 19" fill="none" stroke="#d9453f" stroke-width="2.4" stroke-linecap="round"/></svg>',
    label: "No computer",
  },
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="3" fill="#d9453f" fill-opacity="0.22" stroke="#d9453f" stroke-width="1.5"/></svg>',
    label: "Broken computer (Power / Network)",
  },
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#df9539" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    label: "Keyboard or mouse scroll issue",
  },
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="7" width="20" height="10" rx="5" fill="none" stroke="#38bdf8" stroke-width="1.6"/><rect x="7" y="11" width="10" height="2" rx="1" fill="#38bdf8"/></svg>',
    label: "USB-C port reported",
  },
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="3" fill="var(--color-success)" fill-opacity="0.3" stroke="var(--color-success)" stroke-width="1.5"/></svg>',
    label: "Newer computer",
  },
  {
    swatch:
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="var(--color-info)" stroke-width="2.5"/></svg>',
    label: "Friend seated",
  },
] as const;

function renderLegendItems(): TemplateResult {
  return html`${LEGEND_SWATCHES.map(
    (row) => html`<div class="flex items-center gap-2 py-0.5">
      <span
        class="size-3.5 shrink-0 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
        >${unsafeHTML(row.swatch)}</span
      >
      <span class="text-[11px] leading-tight">${row.label}</span>
    </div>`,
  )}`;
}

function renderDefaultOptions(state: DialogState) {
  const options = clusterSelectOptions(state);
  // The configured default may not exist on the campus on screen (the picker
  // can show another campus); fall back to the cluster actually open.
  const selected = options.some((c) => c.id === state.defaultId)
    ? state.defaultId
    : state.activeCluster.id;
  return options.map(
    (c) =>
      html`<option value="${c.id}" ?selected="${c.id === selected}">
        ${clusterLabel(c)}
      </option>`,
  );
}

/** Map settings: inline in the header on wide dialogs, behind the gear on narrow. */
function renderSettingsPanel(state: DialogState): TemplateResult {
  const markersOn = state.showMarkers;
  return html`<div id="settings-panel" class="ft-popover settings-panel">
    <div
      id="default-cluster-row"
      style="display:${isOwnCampus(state) ? "" : "none"}"
    >
      <span
        class="settings-label text-xs font-semibold uppercase tracking-wide opacity-60"
        >Default cluster</span
      >
      <select
        class="select select-accent select-sm w-full"
        id="default-cluster-select"
        data-tip="Default cluster"
        data-tip-size="14px"
      >
        ${renderDefaultOptions(state)}
      </select>
    </div>
    <button
      type="button"
      class="btn btn-sm w-full mt-2 justify-between gap-2 ${markersOn
        ? "btn-accent"
        : "btn-ghost"}"
      style="display:${state.markersAvailable
        ? ""
        : "none"};${markersOn ? "border-color: var(--color-accent)" : ""}"
      id="markers-btn"
      aria-pressed=${markersOn ? "true" : "false"}
      data-tip="Toggle chair markers"
      data-tip-size="14px"
    >
      <span>Markers</span>
      <span class="badge badge-xs ${markersOn ? "badge-accent" : "badge-ghost"}"
        >${markersOn ? "ON" : "OFF"}</span
      >
    </button>
    <button
      type="button"
      class="btn btn-sm w-full mt-2 justify-between gap-2 btn-ghost"
      id="map-tour-btn"
      aria-label="How to use the map"
      data-tip="How to use the map"
      data-tip-size="14px"
    >
      <span>How to use the map</span>
      <span
        class="size-5 rounded-full bg-base-300 text-base-content text-xs font-bold flex items-center justify-center"
        >?</span
      >
    </button>
  </div>`;
}

export function renderTemplate(state: DialogState): TemplateResult {
  const { currentTheme, campusOptions, activeCampusId } = state;

  return html`
    <style>
      :host {
        display: block;
        height: 100%;
        overflow: hidden;
      }
      #maximize-btn .maximize-icon,
      #maximize-btn .minimize-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      #maximize-btn .minimize-icon {
        display: none;
      }
      /* Max + close live in their own little card, macOS-style. */
      /* Same 36px circle as the traffic lights, but a neutral disc so the gear
         does not read as a fourth window button. */
      #settings-btn {
        background: color-mix(
          in oklab,
          var(--color-base-content) 12%,
          transparent
        );
        color: var(--color-base-content);
      }
      #settings-btn:hover {
        background: color-mix(
          in oklab,
          var(--color-base-content) 20%,
          transparent
        );
      }
      #maximize-btn.is-maximized .maximize-icon {
        display: none;
      }
      #maximize-btn.is-maximized .minimize-icon {
        display: inline-flex;
      }
      #map-area-clip {
        background: var(--color-base-300);
      }
      #map-area {
        position: relative;
        flex: 1;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: color-mix(
            in oklch,
            var(--color-base-content) 35%,
            transparent
          )
          transparent;
      }
      #map-area::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      #map-area::-webkit-scrollbar-corner {
        background: transparent;
      }
      #map-area::-webkit-scrollbar-track {
        background: transparent;
      }
      #map-area::-webkit-scrollbar-thumb {
        background: color-mix(
          in oklch,
          var(--color-base-content) 35%,
          transparent
        );
        border-radius: 3px;
      }
      #map-area::-webkit-scrollbar-thumb:hover {
        background: color-mix(
          in oklch,
          var(--color-base-content) 55%,
          transparent
        );
      }
      /* Only the map SVG itself: the seat overlay appends its own SVGs (cross,
         USB-C, warning) to #map-area, and a blanket rule stretched them past
         their boxes. */
      #map-area .map-frame svg {
        width: 100%;
        height: auto;
        display: block;
        margin: 0 auto;
        /* The maps ship light defaults; theme their furniture so it stays
           visible in dark mode (pillars, zones, chairs, walls…). */
        --zone-fill: color-mix(
          in oklab,
          var(--color-base-content) 10%,
          var(--color-base-100)
        );
        --zone-stroke: color-mix(
          in oklab,
          var(--color-base-content) 25%,
          var(--color-base-100)
        );
        --chair-fill: color-mix(
          in oklab,
          var(--color-base-content) 22%,
          var(--color-base-100)
        );
        --seat-stroke: color-mix(
          in oklab,
          var(--color-base-content) 45%,
          var(--color-base-100)
        );
        --pillar-fill: color-mix(
          in oklab,
          var(--color-base-content) 55%,
          var(--color-base-100)
        );
        --wall-fill: color-mix(
          in oklab,
          var(--color-base-content) 75%,
          var(--color-base-100)
        );
        --slot-fill: color-mix(
          in oklab,
          var(--color-accent) 16%,
          var(--color-base-100)
        );
        --slot-stroke: color-mix(
          in oklab,
          var(--color-base-content) 25%,
          var(--color-base-100)
        );
        --seat-dead: var(--color-error);
      }
      /* Campus floor plan: theme the walls, labels and zone tints, and make the
         rooms read as the clickable zones they are. The SVG bakes light-mode
         fallbacks for standalone use. */
      #map-area svg .plan-wall {
        stroke: var(--wall-fill, #46525e);
      }
      #map-area svg .plan-walls {
        pointer-events: none;
      }
      #map-area svg .plan-room-group {
        cursor: pointer;
        outline: none;
      }
      #map-area svg .plan-room-group[data-cluster="shi"] {
        --plan-zone: var(--color-info);
      }
      #map-area svg .plan-room-group[data-cluster="fu"] {
        --plan-zone: var(--color-success);
      }
      #map-area svg .plan-room-group[data-cluster="mi"] {
        --plan-zone: var(--color-warning);
      }
      #map-area svg .plan-room {
        fill: color-mix(
          in oklab,
          var(--plan-zone, transparent) 16%,
          transparent
        );
        stroke: color-mix(
          in oklab,
          var(--plan-zone, transparent) 50%,
          transparent
        );
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
        pointer-events: all;
        transition: fill 120ms ease;
      }
      #map-area svg .plan-room-group:hover .plan-room,
      #map-area svg .plan-room-group:focus-visible .plan-room {
        fill: color-mix(
          in oklab,
          var(--plan-zone, transparent) 32%,
          transparent
        );
      }
      #map-area svg .plan-room-group:active .plan-room {
        fill: color-mix(
          in oklab,
          var(--plan-zone, transparent) 42%,
          transparent
        );
      }
      #map-area svg .plan-label {
        fill: var(--color-base-content);
        font-family: var(--font-sans);
        letter-spacing: 0.08em;
        transition: fill 120ms ease;
      }
      #map-area svg .plan-count {
        fill: var(--color-base-content);
        font-family: var(--font-sans);
        font-size: 22px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        text-anchor: middle;
        dominant-baseline: middle;
        opacity: 0.8;
        pointer-events: none;
      }
      #map-area svg .plan-room-group:hover .plan-label,
      #map-area svg .plan-room-group:focus-visible .plan-label {
        fill: var(--color-primary);
      }
      .seat-link {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        overflow: hidden;
        background: #222;
      }
      .seat-link:hover {
        overflow: visible !important;
      }
      .seat-link img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      /* The MI C2/C3 desks face sideways: turn their avatars a quarter turn so
         the photo matches the seat. */
      #seat-overlay .seat-link[data-host^="mic2"] img,
      #seat-overlay .seat-link[data-host^="mic3"] img {
        transform: rotate(90deg);
      }
      .posts rect:not(.custom-screen),
      .posts polygon:not(.custom-screen),
      rect[id]:not(.custom-screen) {
        fill: var(--color-base-200) !important;
      }
      /* Never render the map builder's baked-in "dead seat" crosses. Report
         crosses live in the HTML overlay and are not affected by this. */
      #map-area svg .cross,
      #map-area svg g.crosses {
        display: none !important;
      }
      /* Seats the map builder marked as having a newer computer. */
      #map-area svg rect.seat-newer {
        fill: color-mix(
          in oklab,
          var(--color-success) 30%,
          var(--color-base-200)
        ) !important;
        stroke: var(--color-success) !important;
      }
      /* Avatars are an HTML layer above the SVG, so the occupied-seat ring has
         to live on the link, not on the map's rect. */
      .seat-link.seat-newer {
        outline: 2px solid var(--color-success);
        outline-offset: -2px;
      }
      /* Seats whose computer is broken (Power/Network): a quiet red tint. */
      #map-area svg rect.seat-broken {
        fill: color-mix(
          in oklab,
          var(--color-error) 22%,
          var(--color-base-200)
        ) !important;
        stroke: var(--color-error) !important;
      }
      .seat-link.seat-broken {
        outline: 2px solid var(--color-error);
        outline-offset: -2px;
      }
      /* Friend seated on the map: quiet blue ring above the avatar. */
      .seat-friend-ring {
        display: none;
        position: absolute;
        inset: 0;
        box-sizing: border-box;
        border: 2.5px solid var(--color-info);
        border-radius: inherit;
        pointer-events: none;
        z-index: 2;
      }
      .seat-link.seat-friend .seat-friend-ring {
        display: block;
      }
      .seat-hotspot {
        position: absolute;
        margin: 0;
        padding: 0;
        border: none;
        background: transparent;
        pointer-events: none;
        z-index: 4;
        -webkit-touch-callout: none;
      }
      .seat-hotspot-empty {
        pointer-events: auto;
      }
      .seat-hotspot.report-mode {
        pointer-events: auto;
        cursor: crosshair;
        outline: 2px dashed
          color-mix(in oklab, var(--color-primary) 65%, transparent);
        outline-offset: -2px;
        border-radius: 4px;
      }
      .seat-link {
        -webkit-touch-callout: none;
      }
      .seat-decoration {
        position: absolute;
        pointer-events: none;
        z-index: 5;
      }
      .seat-cross {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        color: var(--color-error);
        display: block;
      }
      .seat-usbc {
        position: absolute;
        right: 6%;
        bottom: 8%;
        display: block;
        width: 38%;
        min-width: 12px;
        max-width: 20px;
        color: var(--color-info);
      }
      .seat-usbc svg {
        display: block;
        width: 100%;
        height: auto;
      }
      /* Non-blocking defect (keyboard, mouse scroll): mirror the USB-C
         presence glyph on the opposite side of the seat. */
      .seat-warning {
        position: absolute;
        left: 6%;
        bottom: 8%;
        display: block;
        width: 38%;
        min-width: 12px;
        max-width: 20px;
        height: auto;
        color: var(--color-warning);
        pointer-events: auto;
        cursor: help;
        /* The Lucide glyph has ~2/24 of empty space below the triangle; drop it
           so its visible bottom matches the USB-C glyph's bottom. */
        transform: translateY(8.33%);
      }
      /* Report taps must reach the hotspot underneath, not the glyph stroke. */
      #seat-overlay.report-mode .seat-warning {
        pointer-events: none;
      }
      .active-friend-icon {
        position: absolute;
        right: -2px;
        bottom: -2px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1px;
        border-radius: 50%;
        background: var(--color-base-100);
        color: var(--color-info);
      }
      #map-area svg text,
      #map-area svg tspan {
        fill: var(--color-base-content) !important;
      }
      .ft-exit-sign {
        pointer-events: none;
        user-select: none;
      }
      .ft-exit-sign path {
        fill: var(--color-base-content);
      }
      #map-area .ft-exit-sign text {
        fill: var(--color-base-content) !important;
        font-weight: 700;
        font-family: var(--font-sans, "Helvetica Neue", Arial, sans-serif);
        letter-spacing: 0.08em;
        dominant-baseline: middle;
      }
      /* Overlay pills over the map: the same 2rem height as the Report and
         Legend buttons, so the corners line up. */
      .ft-overlay-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 2rem;
        padding: 0 10px;
        border-radius: var(--radius-field);
        border: 1px solid var(--color-accent);
        background: var(--color-accent);
        color: var(--color-accent-content);
        font-size: 12px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        box-shadow: 0 2px 8px
          color-mix(in oklab, var(--color-accent) 30%, transparent);
      }
      .ft-overlay-pill.is-static {
        pointer-events: none;
      }
      /* Ghost buttons inside an accent pill need an accent-content hover,
         not the default base-content wash. */
      .ft-overlay-pill .btn-ghost:hover {
        background: color-mix(
          in oklab,
          var(--color-accent-content) 18%,
          transparent
        );
      }
      .campus-option {
        display: flex;
        width: 100%;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        text-align: left;
        font-size: 14px;
        background: transparent;
        border: none;
        cursor: pointer;
        color: inherit;
        white-space: nowrap;
      }
      .campus-option:hover {
        background: color-mix(in oklch, var(--color-base-200) 80%, transparent);
      }
      .campus-option.active {
        color: var(--color-accent);
      }
      .campus-option-flag {
        font-size: 16px;
        line-height: 1;
      }
      .campus-option-name {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #campus-time svg {
        width: 15px;
        height: 15px;
        display: block;
        flex-shrink: 0;
        fill: currentColor;
      }
      @keyframes ft-dialog-pulsate {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.55;
        }
      }
      /* Opacity-only pulse: animating box-shadow repaints the map every frame. */
      .ft-dialog-seat-glow {
        animation: ft-dialog-pulsate 1.6s ease-in-out infinite !important;
      }
      .seat-link.ft-dialog-seat-glow {
        overflow: visible !important;
        z-index: 10;
        box-shadow:
          0 0 0 2px #ff0055,
          0 0 8px 2px #ff0055;
      }
      /* box-shadow does not paint on SVG shapes: use a static drop shadow. */
      #map-area svg .ft-dialog-seat-glow {
        filter: drop-shadow(0 0 6px #ff0055);
      }
      .tabs-scroll {
        flex: 1 1 auto;
        min-width: 0;
        overflow-x: auto;
        flex-wrap: nowrap;
        scrollbar-width: none;
      }
      .tabs-scroll::-webkit-scrollbar {
        display: none;
      }
      .tabs-scroll .tab {
        white-space: nowrap;
        flex-shrink: 0;
      }
      .clusters-nav-summary .clusters-nav-chevron {
        transition: transform 0.2s ease;
      }
      .clusters-tabs-host details.dropdown[open] .clusters-nav-chevron {
        transform: rotate(180deg);
      }
      /* Active tab: an in-flow toolbar above the user grid, so nothing floats
         over the list and no padding hack is needed. */
      .active-view {
        display: flex;
        flex-direction: column;
        min-height: 100%;
      }
      .active-toolbar {
        position: sticky;
        top: 0;
        z-index: 6;
        padding: 8px 16px;
        background: color-mix(
          in oklab,
          var(--color-base-100) 92%,
          transparent
        );
        backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--color-base-300);
      }
      .active-toolbar-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .active-search {
        flex: 1 1 10rem;
        min-width: 8rem;
      }
      /* Keep the count chip on the same 2rem line as the input and buttons. */
      .active-count {
        height: 2rem;
        font-size: 12px;
      }
      .active-grid {
        display: grid;
        /* Fixed card width: the size that fits five per row on a 1200px
           dialog, whatever the number of users. */
        grid-template-columns: repeat(auto-fill, 224px);
        justify-content: start;
        gap: 8px;
        padding: 8px;
        align-content: start;
      }
      .active-card {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 4px;
        padding: 12px 8px;
        border-radius: var(--radius-field);
        background: var(--color-base-200);
        text-align: left;
        min-width: 0;
        position: relative;
      }
      .active-card:hover {
        background: var(--color-base-300);
      }
      .active-avatar-link {
        display: block;
        line-height: 0;
        border-radius: 50%;
        flex-shrink: 0;
        position: relative;
      }
      .active-avatar {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        object-fit: cover;
      }
      .active-avatar.is-friend {
        box-shadow: 0 0 0 2.5px var(--color-info);
      }
      .active-info {
        display: grid;
        grid-template-rows: minmax(0, 1fr) auto;
        align-items: center;
        justify-items: stretch;
        align-self: stretch;
        gap: 4px;
        min-width: 0;
      }
      .active-login {
        display: block;
        width: 100%;
        max-width: 100%;
        min-height: 0;
        text-align: center;
        font-size: 17px;
        font-weight: 700;
        color: var(--color-base-content);
        text-decoration: none;
      }
      .active-login-text {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .active-login:hover {
        text-decoration: underline;
      }
      .active-badges {
        display: grid;
        grid-auto-flow: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
      }
      /* The seat is a link onto the map, so it reads as a chip, not text. */
      .active-location {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 1 auto;
        min-width: 0;
        padding: 4px 6px;
        border-radius: var(--radius-field);
        border: 1px solid var(--color-accent);
        background: color-mix(
          in oklab,
          var(--color-accent) 15%,
          transparent
        );
        color: var(--color-accent);
        font-family: var(--font-mono);
        font-size: 13px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
      }
      .active-location:hover {
        background: var(--color-accent);
        color: var(--color-accent-content);
      }
      .active-location.is-static {
        border-color: var(--color-base-300);
        background: transparent;
        color: var(--color-base-content);
        opacity: 0.7;
        cursor: default;
      }
      .active-since {
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
        padding: 4px 6px;
        border-radius: var(--radius-field);
        border: 1px solid var(--color-info);
        background: color-mix(in oklab, var(--color-info) 15%, transparent);
        color: var(--color-info);
        font-size: 13px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .active-empty {
        grid-column: 1 / -1;
        padding: 32px 16px;
        text-align: center;
        font-size: 13px;
        opacity: 0.6;
      }
      #campus-trigger {
        border: 1px solid
          color-mix(in oklab, var(--color-base-content) 30%, transparent);
      }
      #campus-trigger:hover {
        border-color: color-mix(
          in oklab,
          var(--color-base-content) 55%,
          transparent
        );
      }
      /* One surface for every popover so the panels cannot drift apart. */
      .ft-popover {
        position: absolute;
        z-index: 50;
        border-radius: var(--radius-field);
        background: var(--color-base-100);
        border: 1px solid var(--color-base-300);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.28);
        padding: 8px;
        display: none;
      }
      .campus-menu {
        left: 0;
        top: calc(100% + 4px);
        width: 13rem;
        max-height: min(18rem, 60vh);
        overflow: auto;
        padding: 4px;
      }
      .legend-menu {
        left: 0;
        bottom: calc(100% + 6px);
        width: 15rem;
      }
      .settings-panel {
        right: 12px;
        top: calc(100% + 4px);
        width: 15rem;
      }
      .settings-label {
        display: block;
        margin-bottom: 4px;
      }
      .tab .tab-count,
      .menu .tab-count {
        font-weight: 400;
        opacity: 0.55;
        font-size: 11px;
        margin-left: 6px;
        font-family: var(--font-sans);
      }
    </style>
    <div
      data-theme="${currentTheme}"
      class="bg-base-100 h-full"
      style="display:flex;flex-direction:column;height:100%;overflow:hidden;"
    >
      <div
        class="relative flex items-center justify-between gap-2 shrink-0 px-3 pt-2.5 pb-2 bg-base-100 border-b border-base-300"
      >
        <div class="flex items-center gap-2" style="flex:1 1 auto;min-width:0;">
          <div style="position:relative;">
            <button
              type="button"
              id="campus-trigger"
              class="btn btn-sm btn-ghost gap-1.5 px-2 max-w-[13rem]"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-controls="campus-menu"
              data-tip="Campus"
              data-tip-size="14px"
            >
              <span class="text-base leading-none" id="campus-trigger-flag"
                >${getCampusFlag(
                  campusOptions.find((o) => o.id === activeCampusId)?.name ||
                    activeCampusId,
                )}</span
              >
              <span
                class="text-xs font-semibold uppercase tracking-wide truncate"
                id="campus-trigger-name"
                >${(
                  campusOptions.find((o) => o.id === activeCampusId)?.name ||
                  activeCampusId
                ).toUpperCase()}</span
              >
              <span
                class="campus-nav-chevron size-3 flex-shrink-0 flex items-center justify-center opacity-60"
                aria-hidden="true"
                >${unsafeHTML(
                  CHEVRON_DOWN_SVG.replace("<svg", '<svg width="12" height="12"'),
                )}</span
              >
            </button>
            <div id="campus-menu" class="ft-popover campus-menu">
              ${campusOptions.map(
                (o) =>
                  html`<button
                    type="button"
                    data-campus-id="${o.id}"
                    class="campus-option ${o.id === activeCampusId
                      ? "active"
                      : ""}"
                  >
                    <span class="campus-option-flag"
                      >${getCampusFlag(o.name)}</span
                    >
                    <span class="campus-option-name"
                      >${o.name.toUpperCase()}</span
                    >
                  </button>`,
              )}
            </div>
          </div>
          <span
            id="totals-badge"
            class="badge badge-sm font-mono tabular-nums opacity-70 whitespace-nowrap"
            style="display:none"
            data-tip="Total taken / Total usable seats"
            data-tip-size="14px"
          ></span>
          <div
            class="clusters-tabs-host"
            style="position:relative;flex:1 1 auto;min-width:0;display:flex;align-items:center;"
          ></div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="settings-btn"
            class="btn btn-circle btn-ghost btn-sm"
            aria-label="Map settings"
            aria-haspopup="true"
            aria-expanded="false"
            aria-controls="settings-panel"
            data-tip="Settings"
            data-tip-size="14px"
          >
            ${unsafeHTML(
              SETTINGS_SVG.replace(
                "<svg",
                '<svg width="18" height="18"',
              ).replace('stroke="#fff"', 'stroke="currentColor"'),
            )}
          </button>
          <div id="window-controls" class="window-controls">
            <button
              class="window-max btn btn-circle btn-ghost btn-sm"
              id="maximize-btn"
              aria-label="Maximize"
              data-tip="Maximize"
              data-tip-size="14px"
            >
              <span class="maximize-icon">
                ${unsafeHTML(
                  MAXIMIZE_SVG.replace("<svg", '<svg width="16" height="16"'),
                )}
              </span>
              <span class="minimize-icon">
                ${unsafeHTML(
                  MINIMIZE_SVG.replace("<svg", '<svg width="16" height="16"'),
                )}
              </span>
            </button>
            <button
              class="window-close btn btn-circle btn-ghost btn-sm"
              id="close-btn"
              aria-label="Close the cluster map"
              data-tip="Close"
              data-tip-size="14px"
            >
              ${unsafeHTML(
                X_SVG.replace("<svg", '<svg width="22" height="22"'),
              )}
            </button>
          </div>
        </div>
        ${renderSettingsPanel(state)}
      </div>
      <div class="relative flex-1 min-h-0 mx-3 mb-3 mt-2">
        <div id="map-area-clip" class="rounded-lg overflow-hidden h-full">
          <div id="map-area" class="h-full"></div>
        </div>
        <div
          class="absolute bottom-3 left-3 z-20 flex items-center gap-2"
        >
          <button
            id="report-btn"
            type="button"
            class="btn btn-sm btn-warning gap-2 px-3"
            style="display:none"
            aria-label="Report a computer issue"
            aria-pressed="false"
            data-tip="Report a computer issue"
            data-tip-size="14px"
          >
            ${unsafeHTML(
              BUG_SVG.replace("<svg", '<svg width="16" height="16"'),
            )}
            <span
              id="report-btn-label"
              class="text-xs font-semibold leading-none"
              >Report</span
            >
          </button>
          <button
            id="legend-btn"
            type="button"
            class="btn btn-sm btn-ghost gap-1 px-2 bg-base-100/90 backdrop-blur shadow"
            aria-controls="legend-menu"
            aria-expanded="false"
            data-tip="What the markers mean"
            data-tip-size="14px"
          >
            <span
              class="size-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(CIRCLE_QUESTION_SVG)}</span
            >
            <span class="text-xs font-semibold leading-none">Legend</span>
          </button>
          <div id="legend-menu" class="ft-popover legend-menu">
            ${renderLegendItems()}
          </div>
        </div>
        <div
          id="report-hint"
          class="absolute bottom-14 left-3 z-20 rounded-lg bg-base-100/90 px-2 py-1 text-[11px] font-medium shadow backdrop-blur"
          style="display:none"
        >
          Tap a seat to report
        </div>
        <div
          id="updated-badge"
          class="ft-overlay-pill is-static absolute bottom-3 right-3 z-20"
          style="display:none"
        >
          <span id="badge-text">60s</span>
        </div>
        <div
          id="top-left-badges"
          class="absolute top-2 left-2 z-20 flex items-center gap-2"
        >
          <div id="seat-count-badge" class="ft-overlay-pill is-static">
            - / -
          </div>
          <div
            id="campus-time"
            class="ft-overlay-pill is-static gap-1 whitespace-nowrap"
            style="display:none"
          >
            <span
              id="campus-time-icon"
              class="size-4 flex items-center justify-center"
              >${unsafeHTML(CLOCK_SVG)}</span
            >
            <span id="campus-time-text"></span>
          </div>
        </div>
        <div
          id="zoom-controls"
          class="ft-overlay-pill absolute top-2 right-2 z-20 gap-0.5 px-1"
        >
          <button
            class="btn btn-ghost btn-xs text-accent-content"
            id="zoom-reset"
            aria-label="Fit the map"
            data-tip="Fit the map"
            data-tip-size="14px"
          >
            <span
              class="size-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(FIT_SVG)}</span
            >
          </button>
          <div class="w-px h-4 bg-accent-content/40"></div>
          <button
            class="btn btn-ghost btn-xs text-accent-content"
            id="zoom-out"
            aria-label="Zoom out"
            data-tip="Zoom out"
            data-tip-size="14px"
          >
            <span
              class="size-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(MINUS_SVG)}</span
            >
          </button>
          <span
            class="zoom-pct text-xs tabular-nums font-mono w-9 text-center"
            >100%</span
          >
          <button
            class="btn btn-ghost btn-xs text-accent-content"
            id="zoom-in"
            aria-label="Zoom in"
            data-tip="Zoom in"
            data-tip-size="14px"
          >
            <span
              class="size-4 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              >${unsafeHTML(ZOOM_PLUS_SVG)}</span
            >
          </button>
        </div>
      </div>
    </div>
  `;
}
