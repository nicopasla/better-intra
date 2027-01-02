import { AVATAR_SELECTOR } from "../profile/selectors.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import { STATE_KEYS } from "../../config.ts";

function isProfileShellReady(): boolean {
  return (
    !!document.querySelector(AVATAR_SELECTOR) ||
    !!document.getElementById("hub-gear-btn")
  );
}

async function waitForProfileShell(timeoutMs = 2000): Promise<boolean> {
  if (isProfileShellReady()) return true;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 100));
    if (isProfileShellReady()) return true;
  }
  return isProfileShellReady();
}

const DEBUG_FLAG = "ft_welcome_debug";

/** Force the welcome screen: localStorage `ft_welcome_debug = "1"` or `?ft_welcome=1`. */
function isDebugWelcomeForced(): boolean {
  try {
    if (localStorage.getItem(DEBUG_FLAG) === "1") return true;
  } catch {
    /* storage unavailable */
  }
  return new URLSearchParams(location.search).get("ft_welcome") === "1";
}

export async function maybeShowWelcome(): Promise<void> {
  try {
    const forced = isDebugWelcomeForced();
    if (!forced && !IS_PROFILE_V3) return;

    if (forced) {
      const { openWelcome } = await import("./welcome.ui.ts");
      await openWelcome();
      return;
    }

    const { PENDING_WELCOME } = (await chrome.storage.local.get(
      STATE_KEYS.PENDING_WELCOME,
    )) as { PENDING_WELCOME?: boolean };

    if (!PENDING_WELCOME) return;

    if (!(await waitForProfileShell())) return;

    const { openWelcome } = await import("./welcome.ui.ts");

    await chrome.storage.local.remove(STATE_KEYS.PENDING_WELCOME);

    try {
      await openWelcome();
    } catch (e) {
      await chrome.storage.local.set({ [STATE_KEYS.PENDING_WELCOME]: true });
      throw e;
    }
  } catch (e) {
    console.error("Better Intra: failed to show the welcome screen", e);
  }
}
