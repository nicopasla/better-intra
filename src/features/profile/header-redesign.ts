/**
 * Profile header redesign (v2 beta): keeps existing profile-card / shortcuts /
 * badges styling intact and only adds the framed cover, translucent card
 * surfaces and compact Pace/contact accents.
 */
import { ensureDocumentStyle } from "../../utils/style.ts";
import { getConfigMany } from "../../config.ts";
import { isBetaV2Active } from "../beta/features.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import PHONE_ICON from "../../assets/svg/phone-lucide.svg?raw";
import MAIL_ICON from "../../assets/svg/mail-lucide.svg?raw";
import GHOST_ICON from "../../assets/svg/ghost-lucide.svg?raw";
import RUNNING_ICON from "../../assets/svg/person-running-lucide.svg?raw";
import BLACKHOLE_ICON from "../../assets/svg/skull.svg?raw";

const MAX_INTENSITY_SECS = 3600 * 12;

interface LogtimeWeekData {
  start: string;
  days: Record<string, number>;
  total: number;
}

let hookLogtimeDays: Record<string, number> | null = null;
let hookLogtimeTimer: number | null = null;
let weekShowStreak = true;
let weekDaysMode: "date" | "days" | "both" = "date";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate(),
  )}`;
}

function startOfWeekKey(date = new Date()): string {
  let saturday = false;
  try {
    saturday = localStorage.getItem("ft_week_start") === "saturday";
  } catch {
    /* private mode */
  }
  const startDow = saturday ? 6 : 1;
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const offset = (day.getDay() - startDow + 7) % 7;
  day.setDate(day.getDate() - offset);
  return localDayKey(day);
}

function shiftKey(key: string, days: number): string {
  const d = new Date(`${key}T00:00:00`);
  d.setDate(d.getDate() + days);
  return localDayKey(d);
}

function fmtHours(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return m > 0 ? `${h}h${pad2(m)}` : `${h}h`;
}

function daysUntilText(dateText: string): string {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dateText.trim());
  if (!match) return "";
  const target = new Date(
    Number(match[3]),
    Number(match[2]) - 1,
    Number(match[1]),
  );
  if (Number.isNaN(target.getTime())) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff > 1) return `in ${diff} days`;
  if (diff === 1) return "in 1 day";
  if (diff === 0) return "today";
  return `${-diff} days ago`;
}

function contrastText(color: string): "#000000" | "#ffffff" {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return "#ffffff";
  let hex = m[1];
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 >= 180
    ? "#000000"
    : "#ffffff";
}

function profileLogin(): string {
  if (location.pathname.startsWith("/users/")) {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts[1]) return parts[1];
  }
  return getLoginFromPage() ?? "";
}

const STYLE_ID = "ft-profile-header-redesign-style";

function injectHeaderStyles(): void {
  const CSS = `
    .ft-ph-header {
      margin: 1rem !important;
      width: calc(100% - 2rem) !important;
      padding: 0.5rem;
      border-radius: 0.5rem;
      overflow: hidden;
      border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
      filter: drop-shadow(0 3px 3px rgb(0 0 0 / 0.12));
    }
    .ft-ph-header > div {
      padding: 0.5rem !important;
    }
    html body .ft-ph-header.ft-ph-header.ft-ph-header,
    html body div:has(> header.ft-ph-header.ft-ph-header),
    html body .content.content-animation {
      background-color: hsl(
        var(--bi-header, var(--background, var(--card, 220 20% 10%)))
      ) !important;
    }

    /* Pace: compact header badges only; chart geometry stays untouched. */
    .ft-ph-pace-head {
      justify-content: flex-start !important;
      border-bottom: 0 !important;
      padding-right: 12px !important;
    }
    .ft-ph-pace-head > div:first-child {
      display: inline-flex;
      flex-direction: row;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
      border-radius: 10px;
      line-height: 1.2;
      font-size: 0.75rem;
      align-self: center;
      margin-left: 0;
    }
    .ft-ph-pace-head > div:first-child > span:first-child {
      font-weight: 600;
      opacity: 0.7;
    }
    .ft-ph-pace-head > div:first-child > span:last-child {
      font-weight: 700;
    }
    .ft-ph-deadline-source,
    .ft-ph-pace-source {
      display: none !important;
    }
    .ft-ph-pace-head-empty {
      display: none !important;
    }
    .ft-ph-pace-outer {
      padding-bottom: 0 !important;
      height: 100%;
      min-height: 0;
    }
    .ft-ph-pace-col {
      height: 100%;
      min-height: 0;
      gap: 0 !important;
      justify-content: flex-start !important;
    }
    .ft-ph-pace-inner {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
    }
    .ft-ph-pace-head {
      flex: 0 0 auto;
      height: auto !important;
      min-height: 2.25rem;
      padding: 6px 12px !important;
    }
    .ft-ph-pace-bigcard {
      background: transparent !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      overflow: visible !important;
      backdrop-filter: none !important;
    }
    .ft-ph-pace-row {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr) auto;
      flex: 1 1 auto !important;
      min-height: 0;
      height: auto !important;
      padding: 0 !important;
      gap: 8px;
      align-items: stretch !important;
    }
    .ft-ph-pace-donut {
      grid-column: 1;
      grid-row: 1 / span 2;
      min-width: 0;
      width: auto !important;
      flex-direction: column !important;
      justify-content: center;
      align-items: center;
      gap: 2px !important;
      padding: 5px 4px !important;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, currentColor 4%, transparent);
    }
    .ft-ph-pace-donut p {
      opacity: 0.75;
      font-size: 0.8125rem;
      margin: 0 !important;
    }
    .ft-ph-pace-donut svg {
      width: 132px !important;
      height: 132px !important;
      flex: none;
    }
    .ft-ph-pace-pace {
      grid-column: 2;
      grid-row: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 6px 10px;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, currentColor 4%, transparent);
      font-size: 0.9375rem;
      font-weight: 600;
      text-align: center;
    }
    .ft-ph-pace-pace b {
      font-size: 1.5rem;
      font-weight: 700;
    }
    .ft-ph-pace-pace .ft-ph-pace-icon {
      width: 22px;
      height: 22px;
      flex: none;
    }
    .ft-ph-pace-pace.is-red,
    .ft-ph-pace-pace.is-red b,
    .ft-ph-pace-pace.is-red span {
      color: #ef4444 !important;
    }
    .ft-ph-pace-deadline {
      grid-column: 2;
      grid-row: 2;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: space-evenly;
      gap: 4px;
      padding: 8px 6px;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, currentColor 4%, transparent);
      font-size: 0.75rem;
      text-align: center;
    }
    .ft-ph-pace-row:not(:has(.ft-ph-pace-pace)) .ft-ph-pace-deadline {
      grid-row: 1 / span 2;
    }
    .ft-ph-pace-deadline-label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      opacity: 0.7;
      font-weight: 600;
      font-size: 0.9375rem;
    }
    .ft-ph-pace-deadline-label .ft-ph-blackhole-icon {
      width: 16px;
      height: 16px;
      flex: none;
    }
    .ft-ph-pace-deadline-value {
      align-self: stretch;
      padding: 3px 6px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
      background: color-mix(in srgb, currentColor 5%, transparent);
      font-size: 1.0625rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .ft-ph-pace-deadline-value.is-red {
      border-color: color-mix(in srgb, #ef4444 45%, transparent);
      background: color-mix(in srgb, #ef4444 12%, transparent);
      color: #f87171;
    }
    .ft-ph-pace-deadline-sub {
      opacity: 0.65;
      font-size: 0.8125rem;
      line-height: 1.1;
    }

    /* Personal info / contact card */
    .ft-ph-header .ft-profile-card {
      min-width: 0;
      border-radius: 16px !important;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
    }
    .ft-ph-header .ft-profile-card > div.absolute.left-4.top-0,
    .ft-ph-header .ft-profile-card > div:has(> a[href*="/coalitions/"]) {
      left: auto !important;
      right: 1rem !important;
      top: 0 !important;
    }
    .ft-ph-header .ft-profile-card .bg-cover.rounded-full {
      border-width: 3px !important;
      box-shadow: 0 4px 16px
        color-mix(in srgb, var(--user-color, #00babc) 30%, transparent);
    }
    .ft-ph-header .ft-profile-card > div:has(> div > h2.text-2xl) {
      padding: 0.875rem 0.875rem 0 !important;
      gap: 0.5rem !important;
    }
    .ft-ph-header .ft-profile-card h2.text-2xl {
      font-size: clamp(1.25rem, 2.4vw, 1.6rem) !important;
      line-height: 1.15 !important;
      padding: 0 !important;
      padding-right: var(--ft-name-pad-right, 0) !important;
      letter-spacing: -0.01em;
    }
    .ft-ph-header .ft-profile-card div:has(> h2.text-2xl) > p.text-sm {
      display: inline-block;
      align-self: center;
      padding: 2px 10px;
      border-radius: 999px;
      background-color: color-mix(
        in srgb,
        var(--user-color, #00babc) 14%,
        transparent
      );
      color: var(--user-color, hsl(var(--legacy-main)));
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      line-height: 1.3;
      opacity: 1;
      margin-top: 0 !important;
    }
    .ft-ph-header .ft-profile-card .px-8.flex.flex-row {
      margin-top: auto !important;
      margin-left: 0.625rem !important;
      margin-right: 0.625rem !important;
      margin-bottom: 0.625rem !important;
      padding: 0.625rem 0.75rem !important;
      gap: 0.5rem !important;
      min-width: 0;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent) !important;
      border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent) !important;
      border-radius: 10px !important;
      background-color: color-mix(in srgb, currentColor 4%, transparent) !important;
    }
    .ft-ph-header .ft-profile-card .px-8.flex.flex.flex-row.flex-row {
      padding-left: 0.75rem !important;
    }
    .ft-ph-header .ft-profile-card
      div.flex.flex-row:has(> div.border-t-neutral-600) {
      display: none !important;
    }
    .ft-ph-header .ft-profile-card h1.text-4xl {
      font-size: clamp(1.75rem, 3vw, 2.25rem) !important;
      flex: none;
    }
    .ft-ph-header .ft-profile-card div[role="progressbar"] {
      height: 8px !important;
      border-radius: 999px !important;
      background-color: color-mix(in srgb, currentColor 18%, transparent) !important;
    }
    .ft-ph-header .ft-profile-card div[role="progressbar"] > div {
      background-color: var(--user-color, #00babc) !important;
    }
    .ft-ph-header .ft-profile-card button[role="combobox"] {
      min-width: 0;
      max-width: 100%;
      padding: 2px 8px !important;
      border: 1px solid
        color-mix(in srgb, var(--user-color, #00babc) 35%, transparent) !important;
      border-radius: 8px !important;
      background-color: color-mix(
        in srgb,
        var(--user-color, #00babc) 8%,
        transparent
      ) !important;
      font-weight: 600 !important;
    }
    .ft-ph-header .ft-profile-card button[role="combobox"]:hover,
    .ft-ph-header .ft-profile-card button[role="combobox"]:focus,
    .ft-ph-header .ft-profile-card button[role="combobox"]:focus-visible,
    .ft-ph-header .ft-profile-card button[role="combobox"][data-state="open"] {
      border-color: var(--user-color, #00babc) !important;
      background-color: color-mix(
        in srgb,
        var(--user-color, #00babc) 38%,
        transparent
      ) !important;
      outline: 0 solid transparent !important;
      outline-width: 0 !important;
      outline-style: none !important;
      box-shadow: 0 0 0 2px
        color-mix(in srgb, var(--user-color, #00babc) 35%, transparent) !important;
    }
    .ft-ph-header .ft-profile-card button[role="combobox"] > span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    [role="listbox"] [role="option"] {
      border: 0 !important;
      outline: none !important;
    }
    [role="listbox"] [role="option"]:hover,
    [role="listbox"] [role="option"]:focus,
    [role="listbox"] [role="option"][data-highlighted] {
      background-color: hsl(var(--primary, 199 89% 48%)) !important;
      color: hsl(var(--primary-foreground, 0 0% 100%)) !important;
      border: 0 !important;
      outline: none !important;
    }
    .ft-ph-header .ft-profile-card [data-ft-badges-row] {
      padding-left: 0.5rem !important;
      padding-right: 0.5rem !important;
    }
    .ft-ph-contact {
      position: relative;
      flex: 1 1 auto;
      width: 100% !important;
      max-width: 100%;
      height: auto !important;
      min-height: 0;
      padding: 0 !important;
      overflow: hidden;
    }
    .ft-ph-side-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px !important;
    }
    .ft-ph-header > div {
      min-width: 0;
    }
    @media (max-width: 1439px) {
      .ft-ph-header > div {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
        gap: 16px !important;
        align-items: stretch !important;
      }
      .ft-ph-header .ft-profile-card {
        flex: 1 1 320px !important;
        width: auto !important;
        max-width: none !important;
        min-width: 0 !important;
      }
      .ft-ph-header .ft-ph-pace-bigcard,
      .ft-ph-header .ft-ph-alumnization-card {
        flex: 1 1 320px !important;
        width: auto !important;
        max-width: none !important;
        min-width: 0 !important;
      }
      .ft-ph-header .ft-ph-side-col {
        flex: 1 0 100% !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        align-self: stretch;
        flex-direction: row !important;
        flex-wrap: wrap;
        align-items: stretch;
        justify-content: center;
      }
      .ft-ph-header #profile-badges-shadow {
        flex: 0 0 auto !important;
        align-self: stretch;
        width: auto !important;
        max-width: 100% !important;
        height: auto !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }
      .ft-ph-header .ft-ph-pace-bigcard,
      .ft-ph-header .ft-ph-pace-outer,
      .ft-ph-header .ft-ph-pace-col,
      .ft-ph-header .ft-ph-pace-inner {
        height: auto !important;
      }
      .ft-ph-header .ft-ph-pace-row {
        flex: 0 0 auto !important;
        grid-template-rows: auto auto auto !important;
      }
      .ft-ph-header .ft-ph-pace-pace {
        grid-column: 1 / -1;
        grid-row: 1;
      }
      .ft-ph-header .ft-ph-pace-donut {
        grid-column: 1;
        grid-row: 2;
      }
      .ft-ph-header .ft-ph-pace-deadline {
        grid-column: 2;
        grid-row: 2;
      }
      .ft-ph-header .ft-ph-week {
        align-self: auto;
        grid-column: 1 / -1;
        grid-row: 3;
      }
      .ft-ph-header .ft-ph-side-col {
        height: auto !important;
      }
      .ft-ph-header .ft-ph-contact {
        flex: 1 1 480px !important;
        width: auto !important;
        max-width: none !important;
        min-width: 0 !important;
      }
      .ft-ph-header .ft-ph-holy-link {
        flex: 0 1 220px !important;
        width: auto !important;
        max-width: 240px !important;
        min-width: fit-content;
      }
      .ft-ph-header .ft-ph-contact-body {
        height: auto !important;
      }
      .ft-ph-header .ft-ph-contact-eta {
        position: static;
        order: 99;
        flex: 1 1 160px;
        max-width: 220px;
      }
      .ft-ph-header .ft-ph-contact-body.has-eta {
        padding-bottom: 10px !important;
      }
    }
    @media (min-width: 1440px) {
      .ft-ph-side-col {
        flex: 0 1 320px !important;
        width: 320px !important;
        max-width: 320px;
        min-width: 250px;
      }
      .ft-ph-header .ft-profile-card {
        flex: 1 1 0% !important;
        width: auto !important;
        min-width: 0 !important;
      }
      .ft-ph-header .ft-ph-card:has([data-ft-days-toggle]),
      .ft-ph-header .ft-ph-alumnization-card {
        flex: 0 1 380px !important;
        width: 380px !important;
        min-width: 0 !important;
      }
    }
    .ft-ph-contact,
    .ft-ph-contact button,
    .ft-ph-contact a,
    .ft-ph-contact-eta,
    .ft-ph-contact * {
      font-family: inherit !important;
    }
    .ft-ph-contact-body {
      display: flex !important;
      flex-wrap: wrap;
      gap: 8px !important;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      padding: 10px;
      justify-content: center;
      align-items: stretch;
      align-content: center;
    }
    .ft-ph-contact-body.has-eta {
      padding-bottom: 64px;
    }
    .ft-ph-contact button {
      display: flex !important;
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-start;
      gap: 4px;
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
      margin: 0;
      padding: 7px 9px !important;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background-color: color-mix(in srgb, currentColor 4%, transparent);
      text-align: left;
      transition: background-color 120ms ease, border-color 120ms ease;
    }
    .ft-ph-contact button:hover {
      background-color: color-mix(in srgb, currentColor 8%, transparent);
      border-color: color-mix(in srgb, currentColor 20%, transparent);
    }
    .ft-ph-contact button::before {
      content: attr(data-ft-contact-label);
      display: block;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 0.5625rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      line-height: 1.1;
      text-transform: uppercase;
      opacity: 0.55;
    }
    .ft-ph-contact button[data-ft-contact-label=""]::before {
      display: none;
    }
    .ft-ph-contact button.ft-ph-campus-hidden {
      display: none !important;
    }
    .ft-ph-contact button[data-ft-contact-label="Email"] {
      order: -1;
    }
    .ft-ph-contact button > div {
      gap: 6px !important;
      min-width: 0;
      width: 100%;
      min-height: 1.125rem;
      align-items: center;
    }
    .ft-ph-contact button > div > div {
      min-width: 0;
    }
    .ft-ph-contact button svg {
      width: 14px !important;
      height: 14px !important;
      margin-right: 0 !important;
      flex: none;
      color: var(--user-color, hsl(var(--legacy-main)));
    }
    .ft-ph-contact button a {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: inherit !important;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
    }
    .ft-ph-contact button > div > div {
      font-size: 0.875rem;
      font-weight: 500;
    }
    .ft-ph-contact button [data-ft-campus-name] {
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ft-ph-contact button[data-ft-friend] svg {
      fill: currentColor;
    }
    .ft-ph-contact button[data-ft-friend] .ft-friend-remove-x,
    .ft-ph-contact button[data-ft-friend] .ft-friend-remove-label {
      display: none;
      color: #ef4444;
    }
    .ft-ph-contact button[data-ft-friend] .ft-friend-remove-x {
      font-size: 1.125rem;
      font-weight: 700;
      line-height: 1;
    }
    .ft-ph-contact button[data-ft-friend] .ft-friend-remove-label {
      font-size: 0.875rem;
      font-weight: 500;
    }
    .ft-ph-contact button[data-ft-friend]:has(.ft-friend-remove-x):hover svg,
    .ft-ph-contact button[data-ft-friend]:has(.ft-friend-remove-x):hover .ft-friend-text {
      display: none;
    }
    .ft-ph-contact button[data-ft-friend]:hover .ft-friend-remove-x,
    .ft-ph-contact button[data-ft-friend]:hover .ft-friend-remove-label {
      display: inline;
    }

    /* PWA-style "This week" logtime card under the Pace donut. */
    .ft-ph-week {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      margin: 0;
      padding: 10px 12px;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, currentColor 4%, transparent);
    }
    .ft-ph-week-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin-bottom: 3px;
    }
    .ft-ph-week-title {
      margin-right: auto;
      font-size: 0.8125rem;
      font-weight: 700;
    }
    .ft-ph-week-badges {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      min-width: 0;
    }
    .ft-ph-week-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: auto;
      padding: 2px 8px;
      border: 2px solid currentColor;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.3;
      white-space: nowrap;
    }
    .ft-ph-week-badge.is-warning {
      border-color: color-mix(
        in oklab,
        var(--color-warning) 75%,
        var(--color-base-content)
      );
      background-color: color-mix(
        in oklab,
        var(--color-warning) 12%,
        transparent
      );
      color: color-mix(
        in oklab,
        var(--color-warning) 75%,
        var(--color-base-content)
      );
    }
    .ft-ph-week-badge.is-ghost {
      border-color: color-mix(
        in oklab,
        var(--color-base-content) 35%,
        transparent
      );
      background-color: color-mix(
        in oklab,
        var(--color-base-content) 6%,
        transparent
      );
    }
    .ft-ph-week-badge.is-active {
      border-color: color-mix(
        in oklab,
        var(--color-success) 75%,
        var(--color-base-content)
      );
      background-color: color-mix(
        in oklab,
        var(--color-success) 12%,
        transparent
      );
      color: color-mix(
        in oklab,
        var(--color-success) 75%,
        var(--color-base-content)
      );
    }
    .ft-ph-week-total {
      padding: 2px 8px;
      border: 2px solid currentColor;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.3;
    }
    .ft-ph-week-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 3px;
    }
    .ft-ph-week-cell {
      height: 1.875rem;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      border-radius: 8px;
      line-height: 1;
      background-color: color-mix(in srgb, currentColor 12%, transparent);
    }
    .ft-ph-week-cell.is-empty {
      background-color: color-mix(in srgb, currentColor 8%, transparent);
    }
    .ft-ph-week-cell.is-future {
      opacity: 0.4;
    }
    .ft-ph-week-cell.is-today {
      outline: 2px solid hsl(var(--primary, 199 89% 48%));
      outline-offset: -2px;
    }
    .ft-ph-week-cell.is-skeleton {
      background-color: color-mix(in srgb, currentColor 10%, transparent);
      animation: ft-ph-week-pulse 1.5s ease-in-out infinite;
    }
    @keyframes ft-ph-week-pulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 0.8; }
    }
    .ft-ph-week-weekday {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      opacity: 0.7;
    }
    .ft-ph-week-day {
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .ft-ph-week-note {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.75rem;
      opacity: 0.7;
    }
    .ft-ph-week-retry {
      padding: 2px 8px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
      background: transparent;
      color: inherit;
      font-size: 0.6875rem;
      cursor: pointer;
    }

    /* Holy Graph moved into the personal info card. */
    .ft-ph-holy-link {
      flex: 0 0 auto;
      width: 100%;
      max-width: 100%;
      min-height: 3.5rem !important;
      padding: 0.75rem 1.25rem !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border-radius: 10px;
      font-size: 1rem !important;
      text-decoration: none;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
    }
    html body .ft-ph-holy-link.ft-ph-holy-link {
      background-color: hsl(var(--legacy-main, 180 100% 37%)) !important;
      color: hsl(var(--primary-foreground, 0 0% 100%)) !important;
    }
    html body a.ft-ph-holy-link.ft-ph-holy-link {
      transition: filter 120ms ease, box-shadow 120ms ease;
    }
    html body a.ft-ph-holy-link.ft-ph-holy-link:hover {
      background-color: hsl(var(--legacy-main, 180 100% 37%)) !important;
      color: hsl(var(--primary-foreground, 0 0% 100%)) !important;
      filter: brightness(1.12);
      box-shadow: 0 0 0 2px
        color-mix(in srgb, hsl(var(--legacy-main, 180 100% 37%)) 45%, transparent);
    }
    .ft-ph-holy-link svg {
      width: 24px !important;
      height: 24px !important;
      flex: none;
    }
    html body .ft-ph-holy-link.ft-ph-holy-link span {
      color: hsl(var(--primary-foreground, 0 0% 100%)) !important;
    }

    .ft-ph-contact button a {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: inherit !important;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
    }
    .ft-ph-contact button > div > div {
      font-size: 0.875rem;
      font-weight: 500;
    }
    .ft-ph-contact button [data-ft-campus-name] {
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ft-ph-eta-source {
      display: none !important;
    }
    .ft-ph-contact-eta {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background-color: color-mix(in srgb, currentColor 4%, transparent);
    }
    .ft-ph-contact-eta-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }
    .ft-ph-contact-eta-sub {
      font-family: inherit !important;
      font-size: 0.6875rem;
      opacity: 0.6;
      line-height: 1.1;
      text-align: left;
    }
    .ft-ph-contact-eta-label {
      font-family: inherit !important;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      opacity: 0.65;
      line-height: 1;
    }
    .ft-ph-contact-eta-value {
      font-family: inherit !important;
      padding: 2px 12px;
      border-radius: 10px;
      background-color: color-mix(
        in oklab,
        hsl(var(--primary, 199 89% 48%)) 14%,
        transparent
      );
      color: hsl(var(--primary, 199 89% 48%));
      font-size: 1.125rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* PWA-style "This week" logtime card under the Pace donut. */
    .ft-ph-week {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      margin: 0;
      padding: 10px 12px;
      border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      border-radius: 10px;
      background: color-mix(in srgb, currentColor 4%, transparent);
    }
    .ft-ph-week-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin-bottom: 3px;
    }
    .ft-ph-week-title {
      margin-right: auto;
      font-size: 0.8125rem;
      font-weight: 700;
    }
    .ft-ph-week-badges {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      min-width: 0;
    }
    .ft-ph-week-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: auto;
      padding: 2px 8px;
      border: 2px solid currentColor;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.3;
      white-space: nowrap;
    }
    .ft-ph-week-badge.is-warning {
      border-color: color-mix(
        in oklab,
        var(--color-warning) 75%,
        var(--color-base-content)
      );
      background-color: color-mix(
        in oklab,
        var(--color-warning) 12%,
        transparent
      );
      color: color-mix(
        in oklab,
        var(--color-warning) 75%,
        var(--color-base-content)
      );
    }
    .ft-ph-week-badge.is-ghost {
      border-color: color-mix(
        in oklab,
        var(--color-base-content) 35%,
        transparent
      );
      background-color: color-mix(
        in oklab,
        var(--color-base-content) 6%,
        transparent
      );
    }
    .ft-ph-week-badge.is-active {
      border-color: color-mix(
        in oklab,
        var(--color-success) 75%,
        var(--color-base-content)
      );
      background-color: color-mix(
        in oklab,
        var(--color-success) 12%,
        transparent
      );
      color: color-mix(
        in oklab,
        var(--color-success) 75%,
        var(--color-base-content)
      );
    }
    .ft-ph-week-total {
      padding: 2px 8px;
      border: 2px solid currentColor;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.3;
    }
    .ft-ph-week-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 3px;
    }
    .ft-ph-week-cell {
      height: 1.875rem;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      border-radius: 8px;
      line-height: 1;
      background-color: color-mix(in srgb, currentColor 12%, transparent);
    }
    .ft-ph-week-cell.is-empty {
      background-color: color-mix(in srgb, currentColor 8%, transparent);
    }
    .ft-ph-week-cell.is-future {
      opacity: 0.4;
    }
    .ft-ph-week-cell.is-today {
      outline: 2px solid hsl(var(--primary, 199 89% 48%));
      outline-offset: -2px;
    }
    .ft-ph-week-cell.is-skeleton {
      background-color: color-mix(in srgb, currentColor 10%, transparent);
      animation: ft-ph-week-pulse 1.5s ease-in-out infinite;
    }
    @keyframes ft-ph-week-pulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 0.8; }
    }
    .ft-ph-week-weekday {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      opacity: 0.7;
    }
    .ft-ph-week-day {
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .ft-ph-week-note {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.75rem;
      opacity: 0.7;
    }
    .ft-ph-week-retry {
      padding: 2px 8px;
      border-radius: 10px;
      border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
      background: transparent;
      color: inherit;
      font-size: 0.6875rem;
      cursor: pointer;
    }

    .ft-ph-contact button a {
      color: inherit;
    }

    /* Small pace cards keep the same translucent surface as the old big card. */
    .ft-ph-pace-donut,
    .ft-ph-pace-pace,
    .ft-ph-pace-deadline,
    .ft-ph-week {
      background-color: color-mix(in srgb, #333333 50%, transparent) !important;
    }
  `;
  const existing = document.getElementById(STYLE_ID);
  if (existing) existing.textContent = CSS;
  else ensureDocumentStyle(STYLE_ID, CSS);
}


function svgFromRaw(raw: string): SVGElement {
  const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
  const svg = document.importNode(
    doc.documentElement,
    true,
  ) as unknown as SVGElement;
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

function createPaceIcon(): SVGElement {
  const svg = svgFromRaw(RUNNING_ICON);
  svg.classList.add("ft-ph-pace-icon");
  return svg;
}

function updateDeadlineLabel(
  labelEl: HTMLElement,
  text: string,
  blackhole: boolean,
): void {
  const existingIcon = labelEl.querySelector(".ft-ph-blackhole-icon");
  if (blackhole && !existingIcon) {
    const icon = svgFromRaw(BLACKHOLE_ICON);
    icon.classList.add("ft-ph-blackhole-icon");
    labelEl.prepend(icon);
  } else if (!blackhole && existingIcon) {
    existingIcon.remove();
  }
  let textNode = Array.from(labelEl.childNodes).find(
    (node): node is Text => node.nodeType === Node.TEXT_NODE,
  );
  if (!textNode) {
    textNode = document.createTextNode(text);
    labelEl.appendChild(textNode);
  } else if (textNode.data !== text) {
    textNode.data = text;
  }
}

function renderWeekSkeleton(card: HTMLElement): void {
  card.replaceChildren();
  const head = document.createElement("div");
  head.className = "ft-ph-week-head";
  const title = document.createElement("span");
  title.className = "ft-ph-week-title";
  title.textContent = "This week";
  head.appendChild(title);
  card.appendChild(head);
  const grid = document.createElement("div");
  grid.className = "ft-ph-week-grid";
  for (let i = 0; i < 7; i++) {
    const sk = document.createElement("div");
    sk.className = "ft-ph-week-cell is-skeleton";
    grid.appendChild(sk);
  }
  card.appendChild(grid);
}

function currentStreakFromDays(days: Record<string, number>): number {
  const active = new Set(
    Object.entries(days)
      .filter(([, secs]) => secs > 0)
      .map(([key]) => key),
  );
  if (active.size === 0) return 0;
  const localDay = (key: string) => new Date(`${key}T00:00:00`);
  const shiftDay = (key: string, offset: number) => {
    const d = localDay(key);
    d.setDate(d.getDate() + offset);
    return localDayKey(d);
  };
  const isWeekend = (key: string) => {
    const dow = localDay(key).getDay();
    return dow === 0 || dow === 6;
  };
  const sorted = [...active].sort();
  const first = sorted[0];
  const today = localDayKey(new Date());
  let day = active.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (day >= first) {
    if (active.has(day)) {
      streak++;
      day = shiftDay(day, -1);
    } else if (isWeekend(day)) {
      day = shiftDay(day, -1);
    } else {
      break;
    }
  }
  return streak;
}

function lastSeenFromDays(
  days: Record<string, number>,
  mode: "date" | "days" | "both",
): string {
  const active = Object.keys(days)
    .filter((key) => (days[key] ?? 0) > 0)
    .sort();
  if (active.length === 0) return "N/A";
  const last = active[active.length - 1];
  const [, m, d] = last.split("-");
  if (mode === "date") return `${d}/${m}`;
  const lastDate = new Date(`${last}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  lastDate.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - lastDate.getTime()) / 86400000);
  const relative =
    diff === 0 ? "today" : diff === 1 ? "yesterday" : `${diff} days ago`;
  if (mode === "days") return relative;
  return `${d}/${m} (${relative})`;
}

function weekBadge(label: string, color: string): HTMLElement {
  const badge = document.createElement("span");
  badge.className = "ft-ph-week-badge badge";
  badge.style.borderColor = color;
  badge.style.backgroundColor = `color-mix(in oklab, ${color} 12%, transparent)`;
  badge.textContent = label;
  return badge;
}

function renderWeekData(
  card: HTMLElement,
  data: LogtimeWeekData,
  color: string,
  onRetry: () => void,
): void {
  card.replaceChildren();
  const head = document.createElement("div");
  head.className = "ft-ph-week-head";
  const title = document.createElement("span");
  title.className = "ft-ph-week-title";
  title.textContent = "This week";
  head.appendChild(title);
  if (hookLogtimeDays) {
    const badges = document.createElement("span");
    badges.className = "ft-ph-week-badges";
    if (weekShowStreak) {
      const streak = currentStreakFromDays(hookLogtimeDays);
      const badge = weekBadge(`🔥 ${streak}`, color);
      badge.dataset.tip = `Current streak: ${streak} ${streak === 1 ? "day" : "days"}`;
      badge.dataset.tipSize = "12px";
      badges.appendChild(badge);
    }
    const active = lastSeenFromDays(hookLogtimeDays, weekDaysMode);
    if (active !== "N/A") {
      badges.appendChild(weekBadge(`Active ${active}`, color));
    }
    if (badges.childElementCount > 0) head.appendChild(badges);
  }
  const total = document.createElement("span");
  total.className = "ft-ph-week-total";
  total.style.borderColor = color;
  total.style.backgroundColor = `color-mix(in oklab, ${color} 12%, transparent)`;
  total.textContent = fmtHours(data.total);
  head.appendChild(total);
  card.appendChild(head);

  const grid = document.createElement("div");
  grid.className = "ft-ph-week-grid";
  const today = localDayKey(new Date());
  for (let i = 0; i < 7; i++) {
    const key = shiftKey(data.start, i);
    const date = new Date(`${key}T00:00:00`);
    const secs = data.days[key] ?? 0;
    const future = key > today;
    const isToday = key === today;
    const alpha = Math.min(secs / MAX_INTENSITY_SECS, 1);
    const cell = document.createElement("div");
    cell.className = `ft-ph-week-cell${future ? " is-future" : ""}${
      secs > 0 ? "" : " is-empty"
    }${isToday ? " is-today" : ""}`;
    if (secs > 0) {
      cell.style.backgroundColor = `color-mix(in srgb, ${color} ${Math.round(
        alpha * 100,
      )}%, transparent)`;
      if (alpha > 0.45) cell.style.color = contrastText(color);
    }
    const weekday = document.createElement("span");
    weekday.className = "ft-ph-week-weekday";
    weekday.textContent = date.toLocaleDateString("en-GB", {
      weekday: "narrow",
    });
    const dayNum = document.createElement("span");
    dayNum.className = "ft-ph-week-day";
    dayNum.textContent = String(date.getDate());
    cell.append(weekday, dayNum);
    const weekdayLong = date.toLocaleDateString("en-GB", {
      weekday: "short",
    });
    const month = date.toLocaleDateString("en-GB", { month: "short" });
    cell.dataset.tip = `${weekdayLong} ${date.getDate()} ${month}, ${
      secs > 0 ? fmtHours(secs) : "no logtime"
    }`;
    cell.dataset.tipSize = "12px";
    grid.appendChild(cell);
  }
  card.appendChild(grid);

  // Retry helper not shown unless loading fails; kept for symmetry.
  void onRetry;
}

function renderWeekError(card: HTMLElement, onRetry: () => void): void {
  card.replaceChildren();
  const head = document.createElement("div");
  head.className = "ft-ph-week-head";
  const title = document.createElement("span");
  title.className = "ft-ph-week-title";
  title.textContent = "This week";
  head.appendChild(title);
  card.appendChild(head);
  const note = document.createElement("div");
  note.className = "ft-ph-week-note";
  note.textContent = "Couldn't load this week.";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "ft-ph-week-retry";
  retry.textContent = "Retry";
  retry.addEventListener("click", onRetry);
  note.appendChild(retry);
  card.appendChild(note);
}

function parseLogtimeSeconds(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return 0;
  const parts = value.split(":").map(Number);
  if (parts.length >= 2 && parts.every((n) => Number.isFinite(n))) {
    const [h = 0, m = 0, sec = 0] = parts;
    return h * 3600 + m * 60 + sec;
  }
  return 0;
}

function weekDataFor(start: string): LogtimeWeekData {
  const days: Record<string, number> = {};
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const key = shiftKey(start, i);
    const secs = hookLogtimeDays?.[key] ?? 0;
    days[key] = secs;
    total += secs;
  }
  return { start, days, total };
}

function updateWeekCards(): void {
  const cards = document.querySelectorAll<HTMLElement>(".ft-ph-week");
  cards.forEach((card) => {
    const login = profileLogin();
    if (!login) return;
    const profileCard = card
      .closest("header")
      ?.querySelector<HTMLElement>(".ft-profile-card");
    const color =
      (profileCard
        ? getComputedStyle(profileCard).getPropertyValue("--user-color").trim()
        : "") || "#00babc";
    const start = startOfWeekKey();
    if (hookLogtimeDays) {
      renderWeekData(card, weekDataFor(start), color, () => {
        document.dispatchEvent(new CustomEvent("42_LOGTIME_REQUEST"));
      });
    } else if (!card.querySelector(".ft-ph-week-grid")) {
      renderWeekSkeleton(card);
    }
  });
}

function scheduleWeekFallbackNote(): void {
  if (hookLogtimeTimer !== null) window.clearTimeout(hookLogtimeTimer);
  hookLogtimeTimer = window.setTimeout(() => {
    hookLogtimeTimer = null;
    if (hookLogtimeDays) return;
    document.querySelectorAll<HTMLElement>(".ft-ph-week").forEach((card) => {
      if (card.querySelector(".ft-ph-week-grid")) return;
      card.replaceChildren();
      const head = document.createElement("div");
      head.className = "ft-ph-week-head";
      const title = document.createElement("span");
      title.className = "ft-ph-week-title";
      title.textContent = "This week";
      head.appendChild(title);
      card.appendChild(head);
      const note = document.createElement("div");
      note.className = "ft-ph-week-note";
      note.textContent = "No logtime data available.";
      card.appendChild(note);
    });
  }, 5000);
}

const CONTACT_ICONS: Record<"phone" | "mail" | "erasure", string> = {
  phone: PHONE_ICON,
  mail: MAIL_ICON,
  erasure: GHOST_ICON,
};

function insertContactIcon(
  row: HTMLElement,
  raw: string,
  kind: string,
): void {
  const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.tagName.toLowerCase() !== "svg") return;
  svg.setAttribute("data-ft-contact-icon", kind);
  row.insertBefore(document.importNode(svg, true), row.firstChild);
}

function convertTitleToSharedTip(el: Element): void {
  const title = el.getAttribute("title");
  if (!title) return;
  el.setAttribute("data-tip", title);
  el.setAttribute("data-tip-size", "12px");
  el.removeAttribute("title");
}

function tagHeader(): void {
  const header = document.querySelector<HTMLElement>(
    "header:has(.ft-profile-card)",
  );
  if (!header) return;
  header.classList.add("ft-ph-header");
  header.style.setProperty(
    "background-color",
    "hsl(var(--bi-header, var(--background, var(--card, 220 20% 10%))))",
    "important",
  );

  header
    .querySelectorAll<HTMLElement>(".border-ft-gray-border, .bg-ft-gray\\/50")
    .forEach((card) => {
      if (
        card.classList.contains("ft-profile-card") ||
        card.closest(".ft-profile-card")
      ) {
        return;
      }
      if (
        Array.from(card.querySelectorAll("h3")).some((h) =>
          /alumnization|blackhole/i.test(h.textContent ?? ""),
        )
      ) {
        card.classList.add("ft-ph-alumnization-card");
      } else if (
        card.matches("[data-ft-shortcuts], .ft-shortcuts-icons") ||
        card.querySelector("[data-ft-shortcuts]")
      ) {
        card.classList.add("ft-ph-card");
      } else if (card.querySelector("[data-ft-days-toggle]")) {
        card.classList.add("ft-ph-card", "ft-ph-pace-bigcard");
        const daysToggle = card.querySelector<HTMLElement>(
          "[data-ft-days-toggle]",
        );
        const inner = daysToggle?.parentElement;
        const col = inner?.parentElement;
        const outer = col?.parentElement;
        inner?.classList.add("ft-ph-pace-inner");
        col?.classList.add("ft-ph-pace-col");
        outer?.classList.add("ft-ph-pace-outer");
        daysToggle?.classList.add("ft-ph-pace-row");
        const topRow = daysToggle?.previousElementSibling;
        if (topRow instanceof HTMLElement) topRow.classList.add("ft-ph-pace-head");
        if (daysToggle) {
          Array.from(daysToggle.children).forEach((child) => {
            if (
              child instanceof HTMLElement &&
              (child.querySelector("[data-ft-pace-listener]") ||
                child.querySelector(".border-dotted"))
            ) {
              child.remove();
            }
          });
            const donut = Array.from(daysToggle.children).find(
            (child): child is HTMLElement =>
              child instanceof HTMLElement &&
              (child.textContent ?? "").includes("Elapsed time"),
          );
          if (donut) {
            donut.classList.add("ft-ph-pace-donut");
            const svg = donut.querySelector("svg");
            if (svg && !svg.getAttribute("viewBox")) {
              svg.setAttribute("viewBox", "0 0 135 135");
            }
          }

          // Blackholed / milestone deadline: mirror the original text into a
          // card next to the Elapsed donut instead of moving React nodes.
          const deadlineSource =
            topRow instanceof HTMLElement
              ? Array.from(topRow.children).find(
                  (child): child is HTMLElement =>
                    child instanceof HTMLElement &&
                    /deadline|blackholed/i.test(child.textContent ?? ""),
                )
              : undefined;
          if (deadlineSource) deadlineSource.classList.add("ft-ph-deadline-source");
          const paceSource =
            topRow instanceof HTMLElement
              ? Array.from(topRow.children).find(
                  (child): child is HTMLElement =>
                    child instanceof HTMLElement &&
                    child !== deadlineSource &&
                    /pace/i.test(child.textContent ?? ""),
                )
              : undefined;
          if (paceSource) paceSource.classList.add("ft-ph-pace-source");
          if (topRow instanceof HTMLElement) {
            const hasOtherContent = Array.from(topRow.children).some(
              (child) =>
                child !== deadlineSource && child !== paceSource,
            );
            topRow.classList.toggle(
              "ft-ph-pace-head-empty",
              !hasOtherContent,
            );
          }
          const paceSpans = paceSource
            ? Array.from(paceSource.querySelectorAll("span"))
            : [];
          const paceLabel = paceSpans[0]?.textContent?.trim() ?? "Pace";
          const paceValue = paceSpans[paceSpans.length - 1]?.textContent?.trim() ?? "";
          const sourceSpans = deadlineSource
            ? Array.from(deadlineSource.querySelectorAll("span"))
            : [];
          const deadlineLabel = (
            sourceSpans[0]?.textContent ??
            "Milestone Deadline"
          )
            .replace(/\s*:\s*$/, "")
            .trim();
          const deadlineValueNode =
            sourceSpans[sourceSpans.length - 1] ?? null;
          const deadlineValue =
            deadlineValueNode?.textContent?.trim() ?? "";
          const deadlineIsRed =
            /blackhol/i.test(deadlineLabel) ||
            (deadlineValueNode?.classList.contains("text-red-500") ?? false);
          let deadlineCard = daysToggle.querySelector<HTMLElement>(
            ".ft-ph-pace-deadline",
          );
          if (deadlineSource && deadlineValue) {
            if (!deadlineCard) {
              deadlineCard = document.createElement("div");
              deadlineCard.className = "ft-ph-pace-deadline";
              const label = document.createElement("span");
              label.className = "ft-ph-pace-deadline-label";
              const value = document.createElement("span");
              value.className = "ft-ph-pace-deadline-value";
              const sub = document.createElement("span");
              sub.className = "ft-ph-pace-deadline-sub";
              deadlineCard.append(label, value, sub);
              daysToggle.appendChild(deadlineCard);
            }
            const labelEl = deadlineCard.querySelector<HTMLElement>(
              ".ft-ph-pace-deadline-label",
            );
            if (labelEl) {
              updateDeadlineLabel(
                labelEl,
                deadlineLabel,
                /blackhol/i.test(deadlineLabel),
              );
            }
            const valueEl = deadlineCard.querySelector(
              ".ft-ph-pace-deadline-value",
            );
            if (valueEl) {
              if (valueEl.textContent !== deadlineValue) {
                valueEl.textContent = deadlineValue;
              }
              valueEl.classList.toggle("is-red", deadlineIsRed);
            }
            const subEl = deadlineCard.querySelector(
              ".ft-ph-pace-deadline-sub",
            );
            const subText = daysUntilText(deadlineValue);
            if (subEl) {
              if (subText) subEl.textContent = subText;
              else subEl.remove();
            }
            let paceCard = daysToggle.querySelector<HTMLElement>(
              ".ft-ph-pace-pace",
            );
            if (paceSource && paceValue) {
              if (!paceCard) {
                paceCard = document.createElement("div");
                paceCard.className = "ft-ph-pace-pace";
                const pLabel = document.createElement("span");
                const pValue = document.createElement("b");
                paceCard.append(
                  createPaceIcon(),
                  pLabel,
                  pValue,
                );
              }
              const pLabel = paceCard.querySelector("span");
              const pValue = paceCard.querySelector("b");
              if (pLabel && !paceCard.querySelector(".ft-ph-pace-icon")) {
                paceCard.insertBefore(createPaceIcon(), pLabel);
              }
              if (pLabel && pLabel.textContent !== paceLabel) {
                pLabel.textContent = paceLabel;
              }
              if (pValue && pValue.textContent !== paceValue) {
                pValue.textContent = paceValue;
              }
              const paceNumber = paceValue.match(/\d+/)?.[0] ?? "";
              paceCard.classList.toggle(
                "is-red",
                paceNumber === "22" || paceNumber === "24",
              );
              if (paceCard.parentElement !== daysToggle) {
                daysToggle.insertBefore(paceCard, deadlineCard ?? null);
              }
            } else if (paceCard) {
              paceCard.remove();
            }
          } else if (deadlineCard) {
            deadlineCard.remove();
          }

          const existingWeek =
            daysToggle.querySelector<HTMLElement>(".ft-ph-week") ??
            daysToggle.parentElement?.querySelector<HTMLElement>(".ft-ph-week");
          if (existingWeek) {
            if (existingWeek.parentElement !== daysToggle) {
              daysToggle.appendChild(existingWeek);
            }
          } else {
            const week = document.createElement("div");
            week.className = "ft-ph-week";
            daysToggle.appendChild(week);
            if (profileLogin()) {
              updateWeekCards();
              scheduleWeekFallbackNote();
            }
          }
        }
      } else if (
        card.querySelector(
          'a[href^="mailto:"], a[href^="tel:"], [data-ft-campus-name], .flex.flex-col.justify-center.gap-4',
        )
      ) {
        card.classList.add("ft-ph-card", "ft-ph-contact");
      }
    });

  // Move only the Holy Graph shortcut into the personal info card and drop
  // the shortcuts card (Clusters/Settings).
  const shortcutsCard = header.querySelector<HTMLElement>("[data-ft-shortcuts]");
  const contact = header.querySelector<HTMLElement>(".ft-ph-contact");
  const contactBody =
    contact?.querySelector<HTMLElement>(
      ".flex.flex-col.justify-center.gap-4",
    ) ?? contact;
  if (contactBody) {
    contactBody.classList.add("ft-ph-contact-body");
    contact?.querySelectorAll<Element>("[title]").forEach(convertTitleToSharedTip);
    contactBody.querySelectorAll<HTMLButtonElement>("button").forEach((btn) => {
      btn.querySelectorAll<Element>("[title]").forEach(convertTitleToSharedTip);
      convertTitleToSharedTip(btn);
      {
        const href = btn.querySelector("a")?.getAttribute("href") ?? "";
        const text = btn.textContent ?? "";
        let label = "";
        if (btn.hasAttribute("data-ft-friend")) label = "Friends";
        else if (href.startsWith("tel:")) label = "Phone";
        else if (href.startsWith("mailto:")) label = "Email";
        else if (btn.querySelector("[data-ft-campus-name]")) label = "Campus";
        else if (/\d{2}\/\d{2}\/\d{4}/.test(text)) label = "Data erasure";
        if (btn.getAttribute("data-ft-contact-label") !== label) {
          btn.setAttribute("data-ft-contact-label", label);
        }
        btn.classList.toggle("ft-ph-campus-hidden", label === "Campus");
        if (!btn.hasAttribute("data-tip") && label && label !== "Campus") {
          btn.setAttribute("data-tip", label);
          btn.setAttribute("data-tip-size", "12px");
        }
      }
      const label = btn.getAttribute("data-ft-contact-label");
      if (label === "Data erasure") {
        const match = (btn.textContent ?? "").match(/\d{2}\/\d{2}\/\d{4}/);
        if (match) contactBody.dataset.ftErasureDate = match[0];
        btn.remove();
        return;
      }
      const iconKind =
        label === "Phone"
          ? "phone"
          : label === "Email"
            ? "mail"
            : label === "Data erasure"
              ? "erasure"
              : null;
      if (iconKind) {
        const row = btn.firstElementChild;
        if (row instanceof HTMLElement) {
          const existing = btn.querySelector<SVGElement>(
            `svg[data-ft-contact-icon="${iconKind}"]`,
          );
          let shouldInsert = !existing;
          if (shouldInsert) {
            if (iconKind === "erasure") {
              btn.querySelectorAll("svg").forEach((svg) => svg.remove());
            } else if (btn.querySelector("svg")) {
              shouldInsert = false;
            }
          }
          if (shouldInsert) {
            insertContactIcon(row, CONTACT_ICONS[iconKind], iconKind);
          }
        }
      }
    });

    // Move the Common Core ETA (or Alumnization) from the milestones card
    // into personal info.
    let etaSource = document.querySelector<HTMLElement>(".ft-ms-eta");
    let etaLabel = "Common Core ETA";
    let etaValue = "";
    let etaSub = "";
    let isAlumnization = false;
    if (etaSource) {
      etaLabel = (
        etaSource.querySelector("div")?.textContent ?? "Common Core ETA"
      )
        .replace(/\s*:\s*$/, "")
        .trim();
      etaValue = (
        etaSource.querySelector("button, .font-bold")?.textContent ??
        Array.from(etaSource.children).find(
          (child) => !(child.textContent ?? "").includes("Common Core ETA"),
        )?.textContent ??
        ""
      ).trim();
    } else {
      const heading = Array.from(
        document.querySelectorAll<HTMLElement>("h3"),
      ).find((h) => /alumnization/i.test(h.textContent ?? ""));
      const alumnSource =
        heading?.closest<HTMLElement>(".border-ft-gray-border") ??
        heading?.closest<HTMLElement>("div.w-full.flex.flex-col") ??
        heading?.parentElement ??
        null;
      if (heading && alumnSource) {
        isAlumnization = true;
        etaSource = alumnSource;
        etaLabel = heading.textContent?.trim() || "Alumnization";
        etaValue = alumnSource.querySelector("p")?.textContent?.trim() ?? "";
        etaSub =
          alumnSource.querySelector("button div")?.textContent?.trim() ?? "";
      } else {
        etaSource = null;
      }
    }
    let etaTile = contactBody.querySelector<HTMLElement>(".ft-ph-contact-eta");
    if (etaSource && !isAlumnization) {
      etaSource.classList.add("ft-ph-eta-source");
      if (!etaTile) {
        etaTile = document.createElement("div");
        etaTile.className = "ft-ph-contact-eta";
        const info = document.createElement("div");
        info.className = "ft-ph-contact-eta-info";
        const label = document.createElement("span");
        label.className = "ft-ph-contact-eta-label";
        const sub = document.createElement("span");
        sub.className = "ft-ph-contact-eta-sub";
        info.append(label, sub);
        const value = document.createElement("span");
        value.className = "ft-ph-contact-eta-value";
        etaTile.append(info, value);
      }
      const labelEl = etaTile.querySelector(".ft-ph-contact-eta-label");
      const subEl = etaTile.querySelector(".ft-ph-contact-eta-sub");
      const valueEl = etaTile.querySelector(".ft-ph-contact-eta-value");
      if (labelEl && labelEl.textContent !== etaLabel) {
        labelEl.textContent = etaLabel;
      }
      if (subEl) {
        if (etaSub) subEl.textContent = etaSub;
        else subEl.remove();
      }
      if (valueEl && valueEl.textContent !== etaValue) {
        valueEl.textContent = etaValue;
      }
      if (etaTile.parentElement !== contactBody) {
        contactBody.appendChild(etaTile);
      }
    } else if (etaTile) {
      etaTile.remove();
    }
    const erasureDate = contactBody.dataset.ftErasureDate;
    if (etaTile && etaTile.parentElement === contactBody && erasureDate) {
      etaTile.dataset.tip = `Data erasure: ${erasureDate}`;
      etaTile.dataset.tipSize = "12px";
    }
    contactBody.classList.toggle(
      "has-eta",
      etaTile?.parentElement === contactBody,
    );
  }
  if (contact) {
    const sideCol = contact.parentElement;
    sideCol?.classList.add("ft-ph-side-col");
    const holyLink = (shortcutsCard
      ? Array.from(
          shortcutsCard.querySelectorAll<HTMLAnchorElement>("a[href]"),
        ).find((a) => a.href.includes("/projects/graph"))
      : null) ??
      sideCol?.querySelector<HTMLAnchorElement>("a.ft-ph-holy-link") ??
      contact.querySelector<HTMLAnchorElement>("a.ft-ph-holy-link");
    if (holyLink && sideCol) {
      holyLink.classList.add(
        "ft-ph-holy-link",
        "text-center",
        "text-legacy-main",
        "border",
        "border-legacy-main",
        "py-1.5",
        "px-2",
        "cursor-pointer",
        "text-xs",
        "uppercase",
      );
      holyLink.style.setProperty(
        "color",
        "hsl(var(--primary-foreground, 0 0% 100%))",
        "important",
      );
      holyLink.style.setProperty(
        "background-color",
        "hsl(var(--legacy-main, 180 100% 37%))",
        "important",
      );
      const profileCard = header.querySelector<HTMLElement>(".ft-profile-card");
      if (profileCard) {
        const userColor = (
          profileCard.style.getPropertyValue("--user-color") ||
          getComputedStyle(profileCard).getPropertyValue("--user-color")
        ).trim();
        if (userColor) {
          holyLink.style.setProperty("--user-color", userColor);
        }
      }
      if (holyLink.parentElement !== sideCol) {
        sideCol.appendChild(holyLink);
      }
    }
  }
  if (shortcutsCard && contact) {
    const wrapper = shortcutsCard.parentElement;
    if (wrapper && wrapper !== contact && !wrapper.querySelector("[data-ft-days-toggle]")) {
      wrapper.remove();
    } else {
      shortcutsCard.remove();
    }
  }
}

let started = false;
let scheduled = false;
let betaChecked: boolean | null = null;
let headerHookListening = false;

export async function initHeaderRedesign(): Promise<void> {
  if (betaChecked === null) {
    try {
      const cfg = await getConfigMany([
        "LOGTIME_SHOW_STREAK",
        "LOGTIME_SHOW_DAYS_MODE",
      ]);
      weekShowStreak = Boolean(cfg.LOGTIME_SHOW_STREAK);
      const mode = cfg.LOGTIME_SHOW_DAYS_MODE;
      if (mode === "date" || mode === "days" || mode === "both") {
        weekDaysMode = mode;
      }
    } catch {
      /* keep defaults */
    }
    betaChecked = await isBetaV2Active();
  }
  if (!betaChecked) return;

  const attempt = () => {
    if (!betaChecked) return;
    injectHeaderStyles();
    tagHeader();
  };

  if (!headerHookListening) {
    headerHookListening = true;
    const suppressRadix = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest(".ft-ph-contact")) return;
      event.stopPropagation();
    };
    for (const type of [
      "pointerover",
      "pointermove",
      "pointerdown",
      "focusin",
    ]) {
      document.addEventListener(type, suppressRadix, true);
    }
    document.addEventListener("42_LOGTIME_DATA", (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (!detail || typeof detail !== "object") return;
      const days: Record<string, number> = {};
      for (const [key, value] of Object.entries(
        detail as Record<string, unknown>,
      )) {
        days[key] = parseLogtimeSeconds(value);
      }
      hookLogtimeDays = days;
      if (hookLogtimeTimer !== null) {
        window.clearTimeout(hookLogtimeTimer);
        hookLogtimeTimer = null;
      }
      updateWeekCards();
    });
    document.dispatchEvent(new CustomEvent("42_LOGTIME_REQUEST"));
  }

  attempt();

  if (started || !document.body) return;
  started = true;
  new MutationObserver(() => {
    if (scheduled || !betaChecked) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      attempt();
    });
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["title"],
  });
}
