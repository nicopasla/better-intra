/** Caches local storage reads while keeping values fresh across writes. */

type Raw = Record<string, unknown>;

const ENTRY_TTL_MS = 5000;

interface Entry {
  value: unknown;
  at: number;
}

const cache = new Map<string, Entry>();
const epochs = new Map<string, number>();
const patched = new WeakSet<object>();
let enabled: boolean | null = null;

const clone = <T>(value: T): T =>
  value !== null && typeof value === "object" ? structuredClone(value) : value;

function bump(key: string): void {
  epochs.set(key, (epochs.get(key) ?? 0) + 1);
}

function writeThrough(items: Raw): void {
  for (const [key, value] of Object.entries(items)) {
    bump(key);
    if (value === undefined) cache.delete(key);
    else cache.set(key, { value: clone(value), at: Date.now() });
  }
}

function forget(keys: string | string[]): void {
  for (const key of Array.isArray(keys) ? keys : [keys]) {
    bump(key);
    cache.set(key, { value: undefined, at: Date.now() });
  }
}

function install(): boolean {
  try {
    const storage = globalThis.chrome?.storage;
    const local = storage?.local;
    if (!local || !storage.onChanged?.addListener) return false;
    // resetStorageCache() drops the decision, so re-enter here; never wrap twice.
    if (patched.has(local)) return true;

    const set = local.set.bind(local);
    const remove = local.remove.bind(local);
    const clear = local.clear.bind(local);
    const area = local as unknown as Record<string, unknown>;

    const wrappedSet = (items: Raw, ...rest: unknown[]) => {
      writeThrough(items);
      return (set as (...a: unknown[]) => Promise<void>)(items, ...rest);
    };
    const wrappedRemove = (keys: string | string[], ...rest: unknown[]) => {
      forget(keys);
      return (remove as (...a: unknown[]) => Promise<void>)(keys, ...rest);
    };
    const wrappedClear = (...rest: unknown[]) => {
      for (const key of cache.keys()) bump(key);
      cache.clear();
      return (clear as (...a: unknown[]) => Promise<void>)(...rest);
    };

    area.set = wrappedSet;
    area.remove = wrappedRemove;
    area.clear = wrappedClear;
    // An API object that refuses writes (frozen, or a getter that hands out a
    // fresh function) would leave write-through inert while the cache pretends
    // to stay fresh: only trust the cache once the patch is really in place.
    if (
      area.set !== wrappedSet ||
      area.remove !== wrappedRemove ||
      area.clear !== wrappedClear
    )
      return false;

    storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      for (const key of Object.keys(changes)) {
        if (!cache.has(key)) continue;
        bump(key);
        cache.delete(key);
      }
    });
    patched.add(local);
    return true;
  } catch {
    return false;
  }
}

function isEnabled(): boolean {
  enabled ??= install();
  return enabled;
}

export async function readStored(keys: readonly string[]): Promise<Raw> {
  if (!isEnabled()) {
    return ((await chrome.storage.local.get([...keys])) ?? {}) as Raw;
  }

  const now = Date.now();
  const fresh = (key: string): boolean => {
    const entry = cache.get(key);
    return !!entry && now - entry.at < ENTRY_TTL_MS;
  };
  const missing = keys.filter((k) => !fresh(k));
  let fetched: Raw = {};
  if (missing.length > 0) {
    const before = missing.map((k) => epochs.get(k) ?? 0);
    fetched = ((await chrome.storage.local.get(missing)) ?? {}) as Raw;
    missing.forEach((key, i) => {
      if ((epochs.get(key) ?? 0) !== before[i]) return;
      cache.set(key, { value: clone(fetched[key]), at: Date.now() });
    });
  }

  const out: Raw = {};
  for (const key of keys) {
    out[key] = clone(fresh(key) ? cache.get(key)!.value : fetched[key]);
  }
  return out;
}

/** Test helper: forget every cached value and let `install()` decide again. */
export function resetStorageCache(): void {
  cache.clear();
  epochs.clear();
  enabled = null;
}
