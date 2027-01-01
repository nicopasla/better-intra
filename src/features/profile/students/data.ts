import { getConfig } from "../../../config.ts";
import { workerFetch } from "../../../utils/worker.ts";
import { hashLogin } from "../../../utils/crypto.ts";


export const INITIAL_VISIBLE_COUNT = 30;
export const WINDOW_STEP = 90;

let tourPreview = false;

export function setStudentsTourPreview(on: boolean): void {
  tourPreview = on;
}

const TOUR_STUDENTS: StudentEntry[] = [
  {
    login: "amelie",
    displayname: "Amélie",
    image_url: "https://cdn2.thecatapi.com/images/c8u.jpg",
    begin_at: "2024-09-02T00:00:00Z",
    blackholed_at: null,
    active: true,
    alumni: false,
    pool_month: "august",
    pool_year: "2024",
    level: 14.32,
    correction_point: 42,
    wallet: 980,
  },
  {
    login: "bdurand",
    displayname: "Bob Durand",
    image_url: "https://cdn2.thecatapi.com/images/5sp.jpg",
    begin_at: "2025-09-01T00:00:00Z",
    blackholed_at: null,
    active: true,
    alumni: false,
    pool_month: "august",
    pool_year: "2025",
    level: 7.9,
    correction_point: 18,
    wallet: 420,
  },
  {
    login: "cpetit",
    displayname: "Charlie Petit",
    image_url: "https://cdn2.thecatapi.com/images/17l.jpg",
    begin_at: "2025-09-01T00:00:00Z",
    blackholed_at: null,
    active: false,
    alumni: true,
    pool_month: "august",
    pool_year: "2025",
    level: 5.67,
    correction_point: 9,
    wallet: 260,
  },
  {
    login: "dleroy",
    displayname: "Diana Leroy",
    image_url: "https://cdn2.thecatapi.com/images/bt.jpg",
    begin_at: "2023-09-04T00:00:00Z",
    blackholed_at: null,
    active: true,
    alumni: false,
    pool_month: "august",
    pool_year: "2023",
    level: 21.05,
    correction_point: 87,
    wallet: 1540,
  },
  {
    login: "vmoreau",
    displayname: "Victor Moreau",
    image_url: "https://cdn2.thecatapi.com/images/dg6.jpg",
    begin_at: "2026-01-05T00:00:00Z",
    blackholed_at: "2026-06-01T00:00:00Z",
    active: false,
    alumni: false,
    pool_month: "january",
    pool_year: "2026",
    level: 3.21,
    correction_point: 4,
    wallet: 120,
  },
  {
    login: "emartin",
    displayname: "Emma Martin",
    image_url: "https://cdn2.thecatapi.com/images/2gq.jpg",
    begin_at: "2025-09-01T00:00:00Z",
    blackholed_at: null,
    active: true,
    alumni: false,
    pool_month: "august",
    pool_year: "2025",
    level: 9.73,
    correction_point: 33,
    wallet: 610,
  },
];

export type SortField = "name" | "date";
export type SortDir = "asc" | "desc";
export type StudentsTab = "students" | "new";
export type StudentsView = "grid" | "list";
export type StudentsFilter = "none" | "blackhole" | "alumni" | "freeze";
export type FilterKey = "blackhole" | "alumni" | "freeze";

export interface StudentEntry {
  login: string;
  displayname: string;
  image_url: string;
  begin_at?: string | null;
  blackholed_at?: string | null;
  active?: boolean;
  alumni?: boolean;
  pool_month?: string | null;
  pool_year?: string | null;
  alumnized_at?: string;
  level?: number;
  correction_point?: number;
  wallet?: number;
}

export interface StudentsResponse {
  cached_at?: number;
  data?: StudentEntry[];
}

export interface StudentsFilterOptions {
  intakes: Intake[];
  poolYears: number[];
}

export interface StudentsPageResponse {
  cached_at?: number;
  total?: number;
  active?: number;
  filtered?: number;
  offset?: number;
  limit?: number;
  options?: StudentsFilterOptions;
  data?: StudentEntry[];
  /** The worker served the last full cache while refreshing in the background. */
  stale?: boolean;
  /** A background refresh is running (or waiting for its first result). */
  refreshing?: boolean;
  /** The last background refresh failed; keep showing the cached data. */
  refresh_failed?: boolean;
  /** The cache is still being filled; these rows are a partial snapshot. */
  partial?: boolean;
}

export interface StudentsPageRequestOptions {
  signal?: AbortSignal;
  /** Bypass the worker's failed-refresh cooldown on an explicit Retry. */
  forceRefresh?: boolean;
}

export interface StudentsPageParams {
  offset: number;
  limit: number;
  sort: SortField;
  dir: SortDir;
  filter: StudentsFilter;
  poolIntake: { month: number; year: number } | null;
  poolYear: number | null;
  query: string;
}

export interface Intake {
  month: number;
  year: number;
  label: string;
}

const monthLabel = (value: number) =>
  new Date(Date.UTC(2000, value - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
  });

const MONTH_LABELS = Array.from({ length: 12 }, (_, i) => monthLabel(i + 1));

export function piscineMonthName(month: number): string {
  return MONTH_LABELS[month - 1] ?? String(month);
}

const monthNumber = (name?: string | null): number | null => {
  if (!name) return null;
  const idx = MONTH_LABELS.findIndex(
    (l) => l.toLowerCase() === name.toLowerCase(),
  );
  return idx === -1 ? null : idx + 1;
};

export function poolMonthName(value: number): string {
  return MONTH_LABELS[value - 1]?.toLowerCase() ?? "";
}

export interface PoolIntake {
  month: number;
  year: number;
  label: string;
}

export function poolIntakes(
  entries: StudentEntry[],
  currentYear: number,
): PoolIntake[] {
  const seen = new Set<string>();
  const list: PoolIntake[] = [];
  for (const e of entries) {
    const y = Number(e.pool_year);
    const m = monthNumber(e.pool_month);
    if (!Number.isInteger(y) || y <= 0 || y > currentYear || m == null)
      continue;
    const key = `${m}-${y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ month: m, year: y, label: `${MONTH_LABELS[m - 1]} ${y}` });
  }
  return list.sort((a, b) => b.year - a.year || b.month - a.month);
}

export function formatTimeAgo(ts: number): string {
  const secs = Date.now() / 1000 - ts;
  if (secs < 3) return "now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function formatMonthYear(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(
    d.getFullYear(),
  ).slice(-2)}`;
}

export function isBlackholed(e: StudentEntry): boolean {
  return (
    e.active === false &&
    typeof e.blackholed_at === "string" &&
    new Date(e.blackholed_at).getTime() < Date.now()
  );
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function formatBlackholeDate(iso?: string | null): string {
  const s = formatShortDate(iso);
  return s ? `Blackholed on ${s}` : "";
}

export function formatAlumniDate(iso?: string | null): string {
  const s = formatShortDate(iso);
  return s ? `Alumnized on ${s}` : "";
}

export function isFrozen(e: StudentEntry): boolean {
  return (
    e.active === false &&
    typeof e.blackholed_at === "string" &&
    new Date(e.blackholed_at).getTime() >= Date.now()
  );
}

export function formatPool(e: StudentEntry): string {
  if (!e.pool_month || !e.pool_year) return "";
  const d = new Date(Date.parse(`${e.pool_month} 1, 2000`));
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${e.pool_year.slice(-2)}`;
}

export function formatPoolFull(e: StudentEntry): string {
  if (!e.pool_month || !e.pool_year) return "";
  const d = new Date(Date.parse(`${e.pool_month} 1, 2000`));
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTH_LABELS[d.getMonth()]} ${e.pool_year}`;
}

export function formatLevel(level?: number): string {
  if (typeof level !== "number") return "";
  return `Lvl ${level.toFixed(2)}`;
}

export function nextIntakes(now: Date): Intake[] {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const april = month <= 4 ? { month: 4, year } : { month: 4, year: year + 1 };
  const october =
    month <= 10 ? { month: 10, year } : { month: 10, year: year + 1 };
  return [april, october]
    .sort((a, b) => a.year - b.year || a.month - b.month)
    .map((i) => ({
      ...i,
      label: `${MONTH_LABELS[i.month - 1]} ${i.year}`,
    }));
}

export function beginAtIntake(
  beginAt: string | null | undefined,
): Intake | null {
  if (!beginAt) return null;
  const d = new Date(beginAt);
  if (Number.isNaN(d.getTime())) return null;
  return { month: d.getMonth() + 1, year: d.getFullYear(), label: "" };
}

function beginTimestamp(e: StudentEntry): number {
  return e.begin_at ? new Date(e.begin_at).getTime() : 0;
}

function poolTimestamp(e: StudentEntry): number {
  if (!e.pool_year || !e.pool_month) return 0;
  const d = new Date(Date.parse(`${e.pool_month} 1, ${e.pool_year}`));
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

export function sortEntries(
  list: StudentEntry[],
  tab: StudentsTab,
  sortField: SortField,
  nameDir: SortDir,
  dateDir: SortDir,
): StudentEntry[] {
  return [...list].sort((a, b) => {
    if (sortField === "date") {
      const at = tab === "new" ? poolTimestamp(a) : beginTimestamp(a);
      const bt = tab === "new" ? poolTimestamp(b) : beginTimestamp(b);
      const diff = bt - at;
      const result = dateDir === "desc" ? diff : -diff;
      return result || a.login.localeCompare(b.login);
    }
    const an = `${a.displayname || a.login}`.toLowerCase();
    const bn = `${b.displayname || b.login}`.toLowerCase();
    const cmp = an.localeCompare(bn) || a.login.localeCompare(b.login);
    return nameDir === "asc" ? cmp : -cmp;
  });
}

export function yearOptions(currentYear: number): number[] {
  const years: number[] = [];
  for (let y = currentYear; y >= 2023; y--) {
    years.push(y);
  }
  return years;
}

export function poolYearOptions(
  entries: StudentEntry[],
  currentYear: number,
): number[] {
  const years = new Set<number>();
  for (const e of entries) {
    const y = Number(e.pool_year);
    if (Number.isInteger(y) && y > 0 && y <= currentYear) years.add(y);
  }
  const list = [...years].sort((a, b) => b - a);
  return list.length > 0 ? list : yearOptions(currentYear);
}

async function fetchEndpoint(
  params: URLSearchParams,
): Promise<{ data?: StudentsResponse; unauthorized?: boolean } | null> {
  try {
    const cloudLogin = await getConfig("CLOUD_LOGIN");
    const token = await getConfig("CLOUD_TOKEN");
    if (!cloudLogin || !token) return { unauthorized: true };

    params.set("_", String(Date.now()));
    params.set("login", await hashLogin(cloudLogin));

    const res = await workerFetch(`/api/v1/students?${params}`, { token });
    if (res.status === 401) return { unauthorized: true };
    if (!res.ok) return null;
    const json = (await res.json()) as StudentsResponse | StudentEntry[];
    if (Array.isArray(json)) return { data: { data: json } };
    return { data: json as StudentsResponse };
  } catch {
    return null;
  }
}

export async function fetchStudents(): Promise<{
  data?: StudentsResponse;
  unauthorized?: boolean;
} | null> {
  return fetchEndpoint(new URLSearchParams());
}

export async function fetchStudentsPage(
  params: StudentsPageParams,
  options: StudentsPageRequestOptions = {},
): Promise<{
  data?: StudentsPageResponse;
  unauthorized?: boolean;
} | null> {
  if (tourPreview) {
    await new Promise((r) => setTimeout(r, 80));
    const query = params.query.trim().toLowerCase();
    const matched = TOUR_STUDENTS.filter(
      (s) =>
        !query ||
        s.login.toLowerCase().includes(query) ||
        s.displayname.toLowerCase().includes(query),
    );
    return {
      data: {
        cached_at: Math.floor(Date.now() / 1000),
        total: TOUR_STUDENTS.length,
        active: TOUR_STUDENTS.filter((s) => s.active).length,
        filtered: matched.length,
        offset: params.offset,
        limit: params.limit,
        options: { intakes: [], poolYears: [2023, 2024, 2025, 2026] },
        data: matched.slice(params.offset, params.offset + params.limit),
      },
    };
  }
  try {
    const cloudLogin = await getConfig("CLOUD_LOGIN");
    const token = await getConfig("CLOUD_TOKEN");
    if (!cloudLogin || !token) return { unauthorized: true };

    const search = new URLSearchParams({
      _: String(Date.now()),
      login: await hashLogin(cloudLogin),
      limit: String(params.limit),
      offset: String(params.offset),
      sort: params.sort,
      dir: params.dir,
      filter: params.filter,
    });
    if (params.poolIntake) {
      search.set("pool_month", String(params.poolIntake.month));
      search.set("pool_year", String(params.poolIntake.year));
    } else if (params.poolYear != null) {
      search.set("pool_year", String(params.poolYear));
    }
    if (params.query.trim()) search.set("q", params.query.trim());
    if (options.forceRefresh) search.set("refresh", "1");

    const res = await workerFetch(`/api/v1/students?${search}`, {
      token,
      signal: options.signal,
    });
    if (res.status === 401) return { unauthorized: true };
    if (!res.ok) return null;
    return { data: (await res.json()) as StudentsPageResponse };
  } catch {
    return null;
  }
}

export async function fetchFutureStudents(): Promise<{
  data?: StudentsResponse;
  unauthorized?: boolean;
} | null> {
  if (tourPreview) {
    return {
      data: {
        cached_at: Math.floor(Date.now() / 1000),
        data: TOUR_STUDENTS.slice(0, 3),
      },
    };
  }
  try {
    const cloudLogin = await getConfig("CLOUD_LOGIN");
    const token = await getConfig("CLOUD_TOKEN");
    if (!cloudLogin || !token) return { unauthorized: true };

    const params = new URLSearchParams({
      _: String(Date.now()),
      login: await hashLogin(cloudLogin),
    });

    const res = await workerFetch(`/api/v1/future-students?${params}`, {
      token,
    });
    if (res.status === 401) return { unauthorized: true };
    if (!res.ok) return null;
    return { data: (await res.json()) as StudentsResponse };
  } catch {
    return null;
  }
}

export function isFutureStudent(e: StudentEntry, now = Date.now()): boolean {
  if (!e.begin_at) return false;
  const t = new Date(e.begin_at).getTime();
  return Number.isFinite(t) && t > now;
}

export function groupFutureIntakes(entries: StudentEntry[]): Intake[] {
  const seen = new Set<string>();
  const list: Intake[] = [];
  for (const e of entries) {
    if (!isFutureStudent(e) || !e.begin_at) continue;
    const d = new Date(e.begin_at);
    if (Number.isNaN(d.getTime())) continue;
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const key = `${year}-${month}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ year, month, label: `${piscineMonthName(month)} ${year}` });
  }
  return list.sort((a, b) => a.year - b.year || a.month - b.month);
}
