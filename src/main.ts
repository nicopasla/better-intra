import {
  initThemeManager,
  getIsLight,
} from "./features/profile/theme/theme-manager.ts";
import {
  holdAvatar,
  injectAvatarPendingRule,
  releaseAvatar,
} from "./features/profile/avatar-hold.ts";
import { AVATAR_SELECTOR } from "./features/profile/selectors.ts";
import { initSelectionGuard } from "./utils/selection-guard.ts";
import { primeSharedStyles } from "./utils/shadow-styles.ts";
import {
  IS_EVENTS,
  IS_META,
  IS_PROFILE,
  IS_PROFILE_V2,
  IS_PROFILE_V3,
  IS_PROJECTS,
  IS_SHOP,
} from "./hosts.ts";
import { STATE_KEYS } from "./config.ts";

// Apply the theme before any async work: initThemeManager() colors the page
// synchronously from its cached mode and lifts the pre-paint gate injected by
// public/theme-boot.js. The cloud merge below can hit the network, so it must
// never sit between the first paint and the theme.
void initThemeManager();

// Intra closes dialogs on press; this stops the stray text selection that the
// release behind the dialog would otherwise create.
initSelectionGuard();

// Shadow-root features (profile cards, logtime, students…) share one sheet:
// start its one-time fetch now so the first card paints styled.
if (IS_PROFILE || IS_PROJECTS) primeSharedStyles();

// Shared intranet chrome (pinned navbar, user menu chips, no help link).
void import("./features/chrome/intra-chrome.ts").then((m) =>
  m.initIntraChrome(),
);

// Tooltips pull in lit-html and floating-ui: keep that stack off the boot path
// and initialise it on the first hover/focus, or once the page is idle.
function initTooltipsWhenNeeded(): void {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    document.removeEventListener("pointerover", start, true);
    document.removeEventListener("focusin", start, true);
    void import("./utils/tooltip.ts").then((m) =>
      m.initGlobalTooltips(getIsLight),
    );
  };
  document.addEventListener("pointerover", start, {
    capture: true,
    passive: true,
  });
  document.addEventListener("focusin", start, {
    capture: true,
    passive: true,
  });
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(start, { timeout: 2000 });
  } else {
    window.setTimeout(start, 1500);
  }
}

initTooltipsWhenNeeded();

// Local UI first: fonts and the announcement must not wait on the cloud merge,
// which can hit the network (and time out slowly when offline).
void import("./utils/font-manager.ts").then((m) => m.initFontManager());
void import("./features/announcement/announcement.ts").then((m) =>
  m.initAnnouncementBanner(),
);

void (async () => {
  try {
    const { maybeMergeCloud } = await import("./features/account/account.ts");
    await maybeMergeCloud();
  } catch {
    // merging is best-effort
  }
})();

// Hold the avatar before React paints, so the Intra picture cannot flash
// before the visuals are applied. Released below when profile is off.
injectAvatarPendingRule();
holdAvatar();

// Feature code is loaded on demand and only on the hosts that use it, so the
// heavy profile/logtime/clusters bundles are never fetched elsewhere.
const featureInitializers: { [key: string]: () => Promise<void> } = {
  profile: () =>
    IS_PROFILE_V3 || IS_PROJECTS
      ? import("./features/profile/profile.ts").then((m) => m.initProfile())
      : Promise.resolve(),
  logtime: () =>
    IS_PROFILE_V3
      ? import("./features/logtime/logtime.ts").then((m) => m.initLogtime())
      : Promise.resolve(),
  shortcuts: () =>
    IS_PROFILE
      ? import("./features/shortcuts/shortcuts.ts").then((m) =>
          m.initShortcuts(),
        )
      : Promise.resolve(),
};

(function v2Warning() {
  if (!IS_PROFILE_V2) return;
  if (window.location.pathname !== "/") return;
  if (sessionStorage.getItem("ft-v2-dismissed") === "1") return;

  const dismiss = () => {
    const el = document.getElementById("ft-v2-warning");
    if (el) el.remove();
    sessionStorage.setItem("ft-v2-dismissed", "1");
  };

  const banner = document.createElement("div");
  banner.id = "ft-v2-warning";

  // lit-html is not needed on any other host: importing it lazily keeps it out
  // of the bundle every intra page loads at document_start.
  void import("lit-html").then(({ html, render }) => {
    render(
      html`
      <style>
        #ft-v2-warning {
          position: relative;
          z-index: 999999;
        }
        .ft-v2-bnr {
          background: #ff9800;
          color: #fff;
          padding: 10px 20px;
          text-align: center;
          font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
          font-size: 14px;
          font-weight: 500;
          line-height: 1.4;
          position: relative;
        }
        .ft-v2-bnr a {
          color: #fff;
          font-weight: 700;
        }
        .ft-v2-dismiss {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 20px;
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: inherit;
          opacity: 0.6;
          line-height: 1;
          padding: 4px 8px;
        }
        .ft-v2-dismiss:hover {
          opacity: 1;
        }
      </style>
      <div class="ft-v2-bnr">
        Better Intra is designed for the
        <strong>v3</strong> profile. You are on the old v2.
        <a href="https://profile.intra.42.fr/v3_early_access">Switch to v3</a>
        <button class="ft-v2-dismiss" @click="${dismiss}" data-tip="Dismiss">
          &times;
        </button>
      </div>
    `,
      banner,
    );

    const tryInject = () => {
      if (document.body) {
        document.body.insertBefore(banner, document.body.firstChild);
      } else {
        requestAnimationFrame(tryInject);
      }
    };
    tryInject();
  });
})();

type RestoreAction = "enable" | "restore" | "none";

/**
 * The projects restyle is gated by the beta cohort and a per-device opt-out.
 * Every host resolves both the same way and, when the user turned the restyle
 * off, shows the matching "enable again" control instead of the styling.
 */
async function withProjectsRestyle(
  run: (
    restore: typeof import("./features/project-page/restore.ts"),
  ) => Promise<void>,
  onDisabled: RestoreAction = "none",
): Promise<void> {
  const beta = await import("./features/beta/features.ts");
  if (!(await beta.isFeatureEnabled("projects_restyle"))) return;

  if (await beta.isLocallyDisabled("projects_restyle")) {
    if (onDisabled === "none") return;
    const restore = await import("./features/project-page/restore.ts");
    if (onDisabled === "enable") restore.initEnableButton();
    else restore.initRestoreButton();
    return;
  }

  await run(await import("./features/project-page/restore.ts"));
}

(async function runBetterIntra() {
  // The worker currently returns the result in the query string. Also accept
  // it in the URL fragment (#token=...&login=...): fragments never reach the
  // intra servers or their logs, so the worker can switch to them at any time.
  const oauthParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(
    window.location.hash.replace(/^#/, ""),
  );
  const oauthToken = oauthParams.get("token") ?? hashParams.get("token");
  const oauthLogin = oauthParams.get("login") ?? hashParams.get("login");
  if (oauthToken && oauthLogin) {
    const { clearAuthFlow, peekAuthFlow } = await import(
      "./features/account/auth-callback.ts"
    );
    // Only trust the callback if this extension started a login recently.
    // Otherwise any intra link with ?token=&login= could hijack the account.
    if (!(await peekAuthFlow("cloud"))) {
      console.warn(
        "Better Intra: ignoring unexpected auth callback (no login in progress).",
      );
      history.replaceState(null, "", window.location.pathname);
      return;
    }
    await chrome.storage.local.set({
      CLOUD_TOKEN: oauthToken,
      CLOUD_LOGIN: oauthLogin,
      [STATE_KEYS.PENDING_SETTINGS_RESTORE]: true,
    });
    await chrome.storage.local.remove("CLOUD_AUTH_FAILED");
    await clearAuthFlow("cloud");
    history.replaceState(null, "", window.location.pathname);
    window.opener?.postMessage(
      { type: "42_AUTH_SUCCESS", token: oauthToken, login: oauthLogin },
      window.location.origin,
    );
    window.close();
    return;
  }

  const waitForIntra = async () => {
    const target =
      document.getElementById("root") ||
      document.querySelector(AVATAR_SELECTOR) ||
      document.querySelector("body");

    if (target) {
      try {
        // Beta: sidebar tools (v3) and the Meta side-menu shortcuts.
        void (async () => {
          try {
            const beta = await import("./features/beta/features.ts");
            if (!(await beta.isFeatureEnabled("v3_sidebar"))) return;
            if (await beta.isLocallyDisabled("v3_sidebar")) return;
            if (IS_PROFILE_V3) {
              const sidebar = await import("./features/chrome/v3-sidebar.ts");
              sidebar.initV3Sidebar();
            } else {
              const v2 = await import("./features/chrome/v2-sidebar.ts");
              v2.initV2Sidebar();
              const sidebar = await import("./features/chrome/v3-sidebar.ts");
              sidebar.initV3Sidebar();
              if (IS_META) {
                const meta = await import("./features/chrome/meta-sidebar.ts");
                meta.initMetaSidebar();
              }
            }
          } catch (error) {
            console.error("Better Intra: sidebar feature failed:", error);
          }
        })();

        if (IS_PROJECTS) {
          void import("./features/subjects/tracker.ts").then((m) =>
            m.initSubjectTracker(),
          );
          void import("./features/events/event-feedback.ts").then((m) =>
            m.initEventFeedback(),
          );
          void withProjectsRestyle(async () => {
            const page = await import("./features/project-page/index.ts");
            page.initProjectPageStyles();
          }, "enable");
        }

        void import("./features/back-to-v2.ts").then((m) =>
          m.initBackToV2Confirm(),
        );

        if (IS_PROFILE) {
          void withProjectsRestyle(async (restore) => {
            const marks = await import(
              "./features/events/event-marks-styles.ts"
            );
            if (marks.initEventMarksStyles()) restore.initRestoreButton();
          }, "enable");
        }

        // Event dialog (opened from any host) shares the beta styling.
        void withProjectsRestyle(async () => {
          const modal = await import("./features/events/event-modal-styles.ts");
          modal.initEventModalStyles();
        });

        // v2 "correction point historics" page: full page restyle.
        void withProjectsRestyle(async (restore) => {
          const page = await import(
            "./features/profile-v2/correction-page.ts"
          );
          if (page.initCorrectionPageStyles()) restore.initRestoreButton();
        }, "enable");

        // v2 achievements page: same card language as the project pages.
        void withProjectsRestyle(async (restore) => {
          const page = await import(
            "./features/profile-v2/achievements-page.ts"
          );
          if (page.initAchievementsPageStyles()) restore.initRestoreButton();
        }, "enable");

        // v2 notifications page: same card language as the project pages.
        void withProjectsRestyle(async (restore) => {
          const page = await import(
            "./features/profile-v2/notifications-page.ts"
          );
          if (page.initNotificationsPageStyles()) restore.initRestoreButton();
        }, "enable");

        // Highcharts panels (correction points, etc.) follow the theme.
        void withProjectsRestyle(async () => {
          const charts = await import("./features/charts/highcharts-theme.ts");
          charts.initHighchartsTheme();
        });

        // Shop: same beta cohort, own card/modal restyle.
        if (IS_SHOP) {
          void withProjectsRestyle(async (restore) => {
            const shop = await import("./features/shop/shop-styles.ts");
            if (shop.initShopStyles()) restore.initRestoreButton();
          }, "enable");
        }

        // Event dialogs (calendar, events site) get a Subscribers button.
        if (IS_EVENTS || IS_PROFILE) {
          void import("./features/events/event-calendar-styles.ts").then((m) =>
            m.initEventCalendarStyles(),
          );
          void import("./features/events/event-subscribers.ui.ts").then((m) =>
            m.initEventSubscribers(),
          );
          if (IS_EVENTS) {
            void import("./features/events/event-feedback.ts").then((m) =>
              m.initEventFeedback(),
            );
          }
        }

        // Hub settings are always initialized for the settings page.
        // initHubSettings returns the active feature list.
        const { initHubSettings } = await import(
          "./features/hub/hubSettings.ts"
        );
        const activeScripts = await initHubSettings();

        // Only the profile feature reveals the avatar; otherwise show the Intra one.
        if (!activeScripts.includes("profile")) releaseAvatar();

        void import("./features/campus/campus.ts").then((m) =>
          m.ensureCampusData(),
        );
        void import("./features/profile/visuals.ts").then((m) =>
          m.updateNavAvatar(),
        );

        // Features are independent (they only share the loaded entry modules),
        // so initialize them together instead of serialising their imports.
        await Promise.all(
          activeScripts.map(async (scriptId) => {
            const init = featureInitializers[scriptId];
            if (!init) return;
            try {
              await init();
            } catch (e) {
              console.error(`Feature "${scriptId}" failed to initialize:`, e);
            }
          }),
        );

        const pendingRestore = await chrome.storage.local.get(
          STATE_KEYS.PENDING_SETTINGS_RESTORE,
        );
        if (pendingRestore.PENDING_SETTINGS_RESTORE) {
          const { maybePromptRestore } =
            await import("./features/account/account.ts");
          await maybePromptRestore();
        }

        const { maybePromptConflict } =
          await import("./features/account/account.ts");
        await maybePromptConflict();

        const { maybeShowWelcome } = await import(
          "./features/welcome/welcome.ts"
        );
        await maybeShowWelcome();
      } catch (error) {
        releaseAvatar();
        console.error("Error during init of Better Intra :", error);
      }
    } else {
      setTimeout(() => {
        void waitForIntra();
      }, 100);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => waitForIntra());
  } else {
    waitForIntra();
  }
})();
