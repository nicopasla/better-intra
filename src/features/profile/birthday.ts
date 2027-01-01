import { getConfig } from "../../config.ts";
import { hashLogin } from "../../utils/crypto.ts";
import { workerFetch } from "../../utils/worker.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import { burstBirthdayConfetti } from "../../utils/confetti.ts";

/**
 * Birthday easter egg. Birthdays are written from the admin dashboard (name +
 * month/day, keyed by 42 login). On a matching day profile pages celebrate the
 * person with a party confetti burst.
 */

export interface BirthdayInfo {
  login: string;
  name: string;
  month: number;
  day: number;
}

const cache = new Map<string, BirthdayInfo | null>();
const inFlight = new Map<string, Promise<BirthdayInfo | null>>();
let checkedLogin: string | null = null;
let todayBirthday: BirthdayInfo | null = null;

function sanitizeBirthday(value: unknown, login: string): BirthdayInfo | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = String(raw.name ?? "").trim();
  const month = Number(raw.month);
  const day = Number(raw.day);
  if (
    !name ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  return { login, name: name.slice(0, 64), month, day };
}

async function fetchBirthday(login: string): Promise<BirthdayInfo | null> {
  if (cache.has(login)) return cache.get(login) ?? null;
  const pending = inFlight.get(login);
  if (pending) return pending;

  const request = (async () => {
    try {
      const [token, cloudLogin] = await Promise.all([
        getConfig("CLOUD_TOKEN"),
        getConfig("CLOUD_LOGIN"),
      ]);
      if (!token || !cloudLogin) return null;
      const hashed = await hashLogin(cloudLogin);
      const res = await workerFetch(
        `/api/v1/private/birthdays?target=${encodeURIComponent(login)}&login=${encodeURIComponent(hashed)}`,
        { token },
      );
      if (!res.ok) return null;
      const data = (await res.json()) as { birthday?: unknown };
      const birthday = sanitizeBirthday(data?.birthday, login);
      cache.set(login, birthday);
      return birthday;
    } catch {
      return null;
    } finally {
      inFlight.delete(login);
    }
  })();

  inFlight.set(login, request);
  return request;
}

const DEBUG_FLAG = "ft_birthday_debug";

/** Force the birthday easter egg: localStorage `ft_birthday_debug = "1"` or `?ft_birthday=1`. */
function isDebugBirthdayForced(): boolean {
  try {
    if (localStorage.getItem(DEBUG_FLAG) === "1") return true;
  } catch {
    /* storage unavailable */
  }
  return new URLSearchParams(location.search).get("ft_birthday") === "1";
}

function isBirthdayToday(birthday: BirthdayInfo): boolean {
  const now = new Date();
  return now.getMonth() + 1 === birthday.month && now.getDate() === birthday.day;
}

function waitForPageLoad(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
}

const BIRTHDAY_CONFETTI_INTERVAL_MS = 60 * 60 * 1000;
const lastFiredFallback = new Map<string, number>();

function canFireBirthdayConfetti(login: string, force = false): boolean {
  if (force) return true;
  const key = `ft_birthday_confetti_${login}`;
  const now = Date.now();
  let last = lastFiredFallback.get(key) ?? 0;
  try {
    const stored = Number(localStorage.getItem(key));
    if (Number.isFinite(stored) && stored > last) last = stored;
    if (now - last < BIRTHDAY_CONFETTI_INTERVAL_MS) return false;
    localStorage.setItem(key, String(now));
  } catch {
    if (now - last < BIRTHDAY_CONFETTI_INTERVAL_MS) return false;
  }
  lastFiredFallback.set(key, now);
  return true;
}

/** Cached birthday of the profile currently being viewed, if today is the day. */
export function getTodayBirthday(): BirthdayInfo | null {
  return todayBirthday;
}

/**
 * Fetches the viewed profile's birthday and, when it is today, fires the party
 * confetti on every page load.
 */
export async function maybeCelebrateBirthday(): Promise<void> {
  const login = getLoginFromPage()?.trim().toLowerCase();
  if (!login) return;
  if (checkedLogin === login) return;
  checkedLogin = login;

  const fetched = await fetchBirthday(login);
  const debug = isDebugBirthdayForced();
  const today = new Date();
  const birthday: BirthdayInfo | null = debug
    ? {
        login,
        name: fetched?.name ?? login,
        month: today.getMonth() + 1,
        day: today.getDate(),
      }
    : fetched;
  if (!birthday || (!debug && !isBirthdayToday(birthday))) return;
  todayBirthday = birthday;

  if (!canFireBirthdayConfetti(login, debug)) return;
  await waitForPageLoad();
  window.setTimeout(() => {
    burstBirthdayConfetti();
  }, 1500);
}

export function celebrateBirthdayConfetti(): boolean {
  if (!todayBirthday) return false;
  if (!canFireBirthdayConfetti(todayBirthday.login)) return false;
  burstBirthdayConfetti();
  return true;
}
