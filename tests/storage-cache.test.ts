/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";

type ChangeListener = (
  changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
  areaName: string,
) => void;

interface FakeStorage {
  chrome: typeof chrome;
  store: Map<string, unknown>;
  getCalls: (string | string[] | null)[];
  emit: (changes: Record<string, { newValue?: unknown }>) => void;
}

function createStorage(options: { onChanged?: boolean } = {}): FakeStorage {
  const store = new Map<string, unknown>();
  const listeners: ChangeListener[] = [];
  const getCalls: (string | string[] | null)[] = [];

  const get = vi.fn(async (keys: string | string[] | null) => {
    getCalls.push(keys);
    if (keys === null) return Object.fromEntries(store);
    if (typeof keys === "string") return { [keys]: store.get(keys) };
    return Object.fromEntries(keys.map((key) => [key, store.get(key)]));
  });

  const set = vi.fn(async (items: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(items)) {
      store.set(key, structuredClone(value));
    }
  });

  const remove = vi.fn(async (keys: string | string[]) => {
    for (const key of Array.isArray(keys) ? keys : [keys]) store.delete(key);
  });

  const clear = vi.fn(async () => {
    store.clear();
  });

  const chrome = {
    storage: {
      local: { get, set, remove, clear },
      ...(options.onChanged === false
        ? {}
        : {
            onChanged: {
              addListener: (listener: ChangeListener) => listeners.push(listener),
            },
          }),
    },
  } as unknown as typeof chrome;

  return {
    chrome,
    store,
    getCalls,
    emit: (changes) => {
      for (const listener of listeners) listener(changes, "local");
    },
  };
}

/** A fresh `chrome.storage.local` mock, installed as the global for this test. */
function useStorage(options: { onChanged?: boolean } = {}): FakeStorage {
  const storage = createStorage(options);
  vi.stubGlobal("chrome", storage.chrome);
  return storage;
}

/** The cache keeps module state, so every test needs its own instance. */
async function loadCache() {
  vi.resetModules();
  return import("../src/utils/storage-cache.ts");
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("readStored", () => {
  it("reads each key once and serves the rest from memory", async () => {
    const storage = useStorage();
    storage.store.set("A", 1);
    const { readStored } = await loadCache();

    expect(await readStored(["A"])).toEqual({ A: 1 });
    expect(await readStored(["A"])).toEqual({ A: 1 });
    expect(storage.getCalls).toHaveLength(1);
  });

  it("fetches only the keys that are not cached", async () => {
    const storage = useStorage();
    storage.store.set("A", 1);
    storage.store.set("B", 2);
    const { readStored } = await loadCache();

    await readStored(["A"]);
    expect(await readStored(["A", "B"])).toEqual({ A: 1, B: 2 });
    expect(storage.getCalls[1]).toEqual(["B"]);
  });

  it("exposes a local write without another storage read", async () => {
    const storage = useStorage();
    const { readStored } = await loadCache();

    expect((await readStored(["A"])).A).toBeUndefined();
    await chrome.storage.local.set({ A: 2 });
    expect((await readStored(["A"])).A).toBe(2);
    expect(storage.getCalls).toHaveLength(1);
  });

  it("exposes a local remove without another storage read", async () => {
    const storage = useStorage();
    storage.store.set("A", 1);
    const { readStored } = await loadCache();

    expect((await readStored(["A"])).A).toBe(1);
    await chrome.storage.local.remove("A");
    expect((await readStored(["A"])).A).toBeUndefined();
    expect(storage.getCalls).toHaveLength(1);
  });

  it("drops a cached key when storage changes elsewhere", async () => {
    const storage = useStorage();
    storage.store.set("A", 1);
    const { readStored } = await loadCache();

    await readStored(["A"]);
    storage.store.set("A", 3);
    storage.emit({ A: { newValue: 3 } });

    expect((await readStored(["A"])).A).toBe(3);
    expect(storage.getCalls).toHaveLength(2);
  });

  it("refreshes an entry once it is older than the TTL", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    const storage = useStorage();
    storage.store.set("A", 1);
    const { readStored } = await loadCache();

    await readStored(["A"]);
    storage.store.set("A", 4);
    now.mockReturnValue(1_000_000 + 5_001);

    expect((await readStored(["A"])).A).toBe(4);
    expect(storage.getCalls).toHaveLength(2);
  });

  it("returns copies, so callers cannot corrupt the cache", async () => {
    const storage = useStorage();
    storage.store.set("A", { list: [1] });
    const { readStored } = await loadCache();

    const first = await readStored(["A"]);
    (first.A as { list: number[] }).list.push(2);

    expect((await readStored(["A"])).A).toEqual({ list: [1] });
  });

  it("reads straight through when onChanged is missing", async () => {
    const storage = useStorage({ onChanged: false });
    storage.store.set("A", 1);
    const { readStored } = await loadCache();

    await readStored(["A"]);
    storage.store.set("A", 2);

    expect((await readStored(["A"])).A).toBe(2);
    expect(storage.getCalls).toHaveLength(2);
  });

  it("re-reads after resetStorageCache without wrapping twice", async () => {
    const storage = useStorage();
    storage.store.set("A", 1);
    const { readStored, resetStorageCache } = await loadCache();
    await readStored(["A"]);
    const setBefore = (chrome.storage.local as unknown as Record<string, unknown>)
      .set;

    // Bypass write-through, as another context would.
    storage.store.set("A", 7);
    resetStorageCache();

    expect((await readStored(["A"])).A).toBe(7);
    expect(storage.getCalls).toHaveLength(2);
    expect(
      (chrome.storage.local as unknown as Record<string, unknown>).set,
    ).toBe(setBefore);
  });
});
