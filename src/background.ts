import { subjectMeta } from "./features/subjects/meta";
import { STATE_KEYS } from "./config.ts";

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.storage.local.set({ [STATE_KEYS.PENDING_WELCOME]: true });
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if ("CLOUD_TOKEN" in changes) {
    void shouldReloadOnTokenChange().then((reload) => {
      if (reload) reloadIntraTabs();
    });
  }
});

async function shouldReloadOnTokenChange(): Promise<boolean> {
  const { WELCOME_ACTIVE_UNTIL } = (await chrome.storage.local.get(
    STATE_KEYS.WELCOME_ACTIVE_UNTIL,
  )) as { WELCOME_ACTIVE_UNTIL?: number };
  return !WELCOME_ACTIVE_UNTIL || Date.now() >= WELCOME_ACTIVE_UNTIL;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "FT_RELOAD_INTRA_TABS") {
    reloadIntraTabs()
      .catch(() => undefined)
      .finally(sendResponse);
    return true;
  }
  if (message?.type === "FT_OPEN_HUB") {
    openHub()
      .catch(() => undefined)
      .finally(sendResponse);
    return true;
  }
  if (message?.type === "FT_SUBJECT_META") {
    subjectMeta(String(message?.url ?? ""))
      .then((modifiedAt) => sendResponse({ modifiedAt }))
      .catch(() => sendResponse({ modifiedAt: null }));
    return true;
  }
  if (message?.type === "FT_FETCH_TEXT") {
    fetchAllowedText(String(message?.url ?? ""))
      .then(sendResponse)
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
  return undefined;
});

/**
 * Content scripts can't read other subdomains' HTML (MV3 CORS), so the
 * sidebar's Projects panel asks the service worker for the projects site's
 * own sidebar. Strictly allowlisted: GET only, HTML only, one host.
 */
const TEXT_FETCH_HOSTS = new Set([
  "projects.intra.42.fr",
  "meta.intra.42.fr",
]);

async function fetchAllowedText(
  url: string,
): Promise<{ ok: boolean; text?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false };
  }
  if (
    parsed.protocol !== "https:" ||
    !TEXT_FETCH_HOSTS.has(parsed.hostname)
  ) {
    return { ok: false };
  }
  try {
    const res = await fetch(parsed.href, {
      credentials: "include",
      headers: { Accept: "text/html" },
    });
    if (!res.ok) return { ok: false };
    const text = await res.text();
    return { ok: true, text: text.slice(0, 400_000) };
  } catch {
    return { ok: false };
  }
}

async function openHub() {
  const tabs = await chrome.tabs.query({ url: "https://*.intra.42.fr/*" });
  const existing = tabs[0];
  if (existing?.id) {
    await chrome.tabs.update(existing.id, { active: true });
    if (existing.windowId) {
      try {
        await chrome.windows.update(existing.windowId, { focused: true });
      } catch {
        // focusing is best-effort
      }
    }
    chrome.tabs.reload(existing.id);
    return;
  }
  await chrome.tabs.create({ url: "https://profile-v3.intra.42.fr/" });
}

async function reloadIntraTabs() {
  const tabs = await chrome.tabs.query({ url: "https://*.intra.42.fr/*" });
  if (tabs.length === 0) {
    const [active] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (active?.id) chrome.tabs.reload(active.id);
    return;
  }
  for (const tab of tabs) {
    if (tab.id) chrome.tabs.reload(tab.id);
  }
}
