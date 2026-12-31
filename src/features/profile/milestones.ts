import { waitFor } from "../../utils/wait-for.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";
import { isBetaV2Active } from "../beta/features.ts";

let milestonesStarted = false;

export async function initMilestones() {
  const betaV2 = await isBetaV2Active();
  injectMilestoneStyles(betaV2);
  if (milestonesStarted) return;
  milestonesStarted = true;
  const hasMilestones = () => {
    const validated = document.querySelectorAll<HTMLElement>(
      ".bg-legacy-main.h-10[data-state]",
    );
    const muted = document.querySelectorAll<HTMLElement>(
      ".bg-legacy-main-muted.h-10[data-state]",
    );
    return validated.length > 0 || muted.length > 0;
  };
  void waitFor(hasMilestones).then((ok) => {
    if (ok) enhanceMilestones(betaV2);
  });
}

function enhanceMilestones(betaV2: boolean) {
  const validated = document.querySelectorAll<HTMLElement>(
    ".bg-legacy-main.h-10[data-state]",
  );
  const muted = document.querySelectorAll<HTMLElement>(
    ".bg-legacy-main-muted.h-10[data-state]",
  );

  validated.forEach((el) => {
    if (el.dataset.fireBg) return;
    el.dataset.fireBg = "true";
    el.classList.add("fire-bg");
  });

  if (muted.length > 0) {
    const current = muted[0];
    if (!current.dataset.fireAnimated) {
      current.dataset.fireAnimated = "true";
      current.classList.add("fire-animated");
    }
  }

  if (betaV2) {
    const sample = validated[0] ?? muted[0];
    if (sample) tagMilestoneCard(sample);
  }
}

function tagMilestoneCard(pill: HTMLElement) {
  const card = pill.closest<HTMLElement>(".h-36");
  if (!card) return;
  card.classList.add("ft-ms-card");
  card.style.setProperty("padding", "0", "important");
  card.style.setProperty("box-sizing", "border-box", "important");
  card.style.setProperty(
    "background-color",
    "hsl(var(--bi-card, var(--card, 220 20% 10%)))",
    "important",
  );
  const wrapper = card.parentElement;
  if (wrapper && wrapper !== document.body) {
    wrapper.style.setProperty(
      "background-color",
      "hsl(var(--bi-header, var(--background, var(--card, 220 20% 10%))))",
      "important",
    );
    wrapper.style.setProperty("padding", "0 1rem 1rem", "important");
    wrapper.style.setProperty("box-sizing", "border-box", "important");
  }

  const [eta, timeline] = Array.from(card.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement,
  );
  eta?.classList.add("ft-ms-eta");
  if (timeline) {
    timeline.classList.add("ft-ms-timeline");
    const track = timeline.firstElementChild;
    if (track instanceof HTMLElement) {
      track.classList.add("ft-ms-track");
      const months = track.children[0];
      if (months instanceof HTMLElement) months.classList.add("ft-ms-months");
      track
        .querySelector<HTMLElement>(".border-b-legacy-main-border")
        ?.classList.add("ft-ms-rule");
    }
  }

  card.querySelectorAll<HTMLElement>(".h-10[data-state]").forEach((el) => {
    el.classList.add("ft-ms-pill");
    el.parentElement?.classList.add("ft-ms-pills");
  });

  const stage = pill.closest<HTMLElement>(".h-\\[59\\%\\]");
  if (stage) {
    stage.classList.add("ft-ms-stage");
    const markerRow = stage.children[1];
    if (markerRow instanceof HTMLElement) {
      markerRow.classList.add("ft-ms-marker-row");
      const marker = markerRow.lastElementChild;
      if (marker instanceof HTMLElement) marker.classList.add("ft-ms-marker");
    }
  }
}

const BASE_STYLES = `
    @property --ft-angle {
      syntax: "<angle>";
      initial-value: 0deg;
      inherits: false;
    }

    @keyframes ft-fire-turn {
      from { --ft-angle: 0deg; }
      to { --ft-angle: 360deg; }
    }

    .fire-bg.h-10 {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      border-radius: 4px;
      background:
        linear-gradient(
          135deg,
          #ff6a00 0%,
          #ff8c00 40%,
          #ff9f1c 100%
        ) !important;
      box-shadow:
        inset 0 1px 0 rgba(255,255,255,0.15),
        inset 0 -8px 18px rgba(0,0,0,0.18);
    }

    .fire-animated.h-10 {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      border-radius: 4px;
    }

    .fire-animated::before {
      content: "";
      position: absolute;
      inset: 0;
      padding: 4px;
      border-radius: inherit;
      background:
        conic-gradient(
          from var(--ft-angle, 0deg),
          #ff3c00,
          #ff7b00,
          #ffd000,
          #ff7b00,
          #ff3c00
        );
      -webkit-mask:
        linear-gradient(#000 0 0) content-box,
        linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      z-index: 3;
      pointer-events: none;
      will-change: background;
      animation: ft-fire-turn 3s linear infinite;
    }

    html.ft-no-anim .fire-animated::before {
      animation: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .fire-animated::before {
        animation: none;
      }
    }

    .fire-animated > * {
      position: relative;
      z-index: 2;
    }
`;

const LEGACY_MARKER_STYLES = `
    div:has(> .bg-red-500.rounded-full.h-3.w-3) {
      position: relative;
      z-index: 1;
      margin-top: -5rem !important;
    }

    .bg-red-500.rounded-full + .w-\\[2px\\] {
      height: 75px;
    }

    .h-\\[59\\%\\].justify-between {
      justify-content: flex-start;
      padding-bottom: 0 !important;
    }
`;

function injectMilestoneStyles(betaV2: boolean) {
  ensureDocumentStyle(
    "fire-milestone-style",
    `${BASE_STYLES}${betaV2 ? "" : LEGACY_MARKER_STYLES}`,
  );
  if (!betaV2) return;
  ensureDocumentStyle("ft-milestone-compact-style", `
    /* Compact modern card for the profile-v3 Common Core ETA + milestones. */
    .ft-ms-card {
      height: auto !important;
      min-height: 0 !important;
      padding: 0 !important;
      box-sizing: border-box;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 0 !important;
      border-radius: 0.875rem;
      border: 1px solid hsl(var(--border, 220 20% 18%));
      background-color: hsl(var(--card, 220 20% 10%)) !important;
      color: hsl(var(--foreground, 213 31% 91%)) !important;
      overflow: hidden;
    }

    html body .ft-ms-card.ft-ms-card.ft-ms-card {
      background-color: hsl(
        var(--bi-card, var(--card, 220 20% 10%))
      ) !important;
    }

    .ft-ms-eta {
      width: 100% !important;
      height: auto !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 0.5rem !important;
      padding: 0.625rem 0.875rem !important;
      border: 0 !important;
      border-bottom: 1px solid hsl(var(--border, 220 20% 18%)) !important;
      font-size: 0.875rem !important;
      line-height: 1.15 !important;
      color: hsl(var(--foreground, 213 31% 91%)) !important;
    }

    .ft-ms-eta > div:first-child {
      padding: 0 !important;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: hsl(var(--muted-foreground, 220 10% 60%));
      white-space: nowrap;
    }

    .ft-ms-eta > button {
      display: inline-flex;
      align-items: center;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      background-color: color-mix(
        in oklab,
        hsl(var(--primary, 199 89% 48%)) 14%,
        transparent
      );
      color: hsl(var(--primary, 199 89% 48%));
      font-size: 0.9375rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .ft-ms-eta.text-white,
    .ft-ms-eta .text-white,
    .ft-ms-eta > button > div {
      color: inherit !important;
    }

    .ft-ms-timeline {
      width: 100% !important;
      height: auto !important;
      margin-bottom: 0 !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
    }

    .ft-ms-track {
      width: 100% !important;
      min-width: 36rem;
      height: auto !important;
      padding: 0 !important;
      box-sizing: border-box;
    }

    .ft-ms-months {
      height: auto !important;
      padding: 0.625rem 0.875rem 0.25rem !important;
      font-size: 0.8125rem;
      color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
    }

    .ft-ms-months > div {
      color: inherit !important;
    }

    .ft-ms-rule {
      width: auto !important;
      margin: 0 0.875rem;
      border-bottom-color: hsl(var(--border, 220 20% 18%)) !important;
    }

    .ft-ms-stage {
      position: relative;
      height: auto !important;
      padding: 0.75rem 0.875rem 0.875rem !important;
      justify-content: flex-start !important;
      gap: 0.5rem;
    }

    .ft-ms-pills {
      gap: 0.25rem !important;
      align-items: center;
      width: 100%;
    }

    .ft-ms-pill {
      height: 2.25rem !important;
      padding-left: 0.5rem !important;
      border-radius: 9999px !important;
    }

    .ft-ms-pill > span {
      padding-left: 0.375rem !important;
      font-size: 0.875rem !important;
      line-height: 1 !important;
    }

    .ft-ms-pill > div {
      width: 1.25rem !important;
      height: 1.25rem !important;
    }

    .ft-ms-pill > div > span {
      font-size: 0.875rem !important;
      line-height: 1 !important;
    }

    .ft-ms-marker-row {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .ft-ms-marker {
      height: 100%;
      margin-top: 0 !important;
      align-items: center;
    }

    .ft-ms-marker > div:first-child {
      width: 0.5rem;
      height: 0.5rem;
    }

    .ft-ms-marker > div:last-child {
      height: 100%;
      opacity: 0.45;
    }
  `,
  );
}
