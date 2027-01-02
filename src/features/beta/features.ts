import { getConfig } from "../../config.ts";
import { hashLogin } from "../../utils/crypto.ts";
import { workerFetch } from "../../utils/worker.ts";

/**
 * Beta features: the worker returns the list enabled for the signed-in 42
 * login. Cached for 15 minutes; an unreachable worker keeps the last known
 * list (empty by default).
 */

/** Better Intra v2 beta: the single flag that gates every beta feature. */
export type FeatureId = "v2";

const CACHE_KEY = "ft-beta-features-v2";
const CACHE_TTL_MS = 15 * 60 * 1000;

type Cache = { features: string[]; at: number };

async function readCache(): Promise<Cache | null> {
  const stored = await chrome.storage.local.get(CACHE_KEY);
  const value = stored[CACHE_KEY] as Cache | undefined;
  return value && Array.isArray(value.features) ? value : null;
}

export async function getBetaFeatures(): Promise<string[]> {
  const cache = await readCache();
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.features;

  const login = (await getConfig("CLOUD_LOGIN"))?.trim();
  const token = (await getConfig("CLOUD_TOKEN"))?.trim();
  if (!login || !token) return cache?.features ?? [];

  try {
    const hashed = await hashLogin(login);
    const response = await workerFetch(
      `/api/v1/private/features?login=${encodeURIComponent(hashed)}`,
      { token },
    );
    if (!response.ok) return cache?.features ?? [];
    const data = (await response.json().catch(() => ({}))) as {
      features?: unknown;
    };
    const features = Array.isArray(data.features)
      ? data.features.filter((id): id is string => typeof id === "string")
      : [];
    await chrome.storage.local.set({
      [CACHE_KEY]: { features, at: Date.now() },
    });
    return features;
  } catch {
    return cache?.features ?? [];
  }
}

export async function isFeatureEnabled(id: FeatureId): Promise<boolean> {
  const features = await getBetaFeatures();
  return features.includes(id);
}

export type JoinBetaResult = "ok" | "connect" | "disabled" | "error";

/** Self-serve beta opt-in for the signed-in 42 account. */
export async function joinBeta(
  id: FeatureId = "v2",
): Promise<JoinBetaResult> {
  const login = (await getConfig("CLOUD_LOGIN"))?.trim();
  const token = (await getConfig("CLOUD_TOKEN"))?.trim();
  if (!login || !token) return "connect";

  try {
    const hashed = await hashLogin(login);
    const response = await workerFetch(
      `/api/v1/private/features/join?login=${encodeURIComponent(hashed)}`,
      { method: "POST", body: { feature: id }, token },
    );
    if (response.status === 401) return "connect";
    if (response.status === 403) return "disabled";
    if (!response.ok) return "error";

    const cache = await readCache();
    const features = [...new Set([...(cache?.features ?? []), id])];
    await chrome.storage.local.set({
      [CACHE_KEY]: { features, at: Date.now() },
    });
    await setLocallyDisabled(id, false);
    return "ok";
  } catch {
    return "error";
  }
}

const OPTOUT_KEY = "ft-beta-optout";
/** Pre-v2 flag ids: their per-device opt-out now applies to the whole v2 beta. */
const LEGACY_IDS = ["projects_restyle", "v3_sidebar"];

/** Per-device opt-out ("restore the original page"), independent of the beta list. */
export async function isLocallyDisabled(id: FeatureId): Promise<boolean> {
  const stored = await chrome.storage.local.get(OPTOUT_KEY);
  const list = stored[OPTOUT_KEY];
  if (!Array.isArray(list)) return false;
  return list.includes(id) || LEGACY_IDS.some((legacy) => list.includes(legacy));
}

/** True when the v2 beta is enabled for this user and not opted out here. */
export async function isBetaV2Active(): Promise<boolean> {
  if (!(await isFeatureEnabled("v2"))) return false;
  return !(await isLocallyDisabled("v2"));
}

export async function setLocallyDisabled(
  id: FeatureId,
  disabled: boolean,
): Promise<void> {
  const stored = await chrome.storage.local.get(OPTOUT_KEY);
  const list = Array.isArray(stored[OPTOUT_KEY])
    ? (stored[OPTOUT_KEY] as string[])
    : [];
  const next = disabled
    ? [...new Set([...list, id])]
    : list.filter((value) => value !== id && !LEGACY_IDS.includes(value));
  await chrome.storage.local.set({ [OPTOUT_KEY]: next });
}
