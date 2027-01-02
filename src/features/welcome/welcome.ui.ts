import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { adoptShadowStyles } from "../../utils/shadow-styles.ts";
import { ensureDocumentStyle } from "../../utils/style.ts";
import { getConfig, CONFIG_DEFAULT, STATE_KEYS } from "../../config.ts";
import {
  HUB_INFO,
  HUB_SETTING_DEFS,
  type FeatureCardOption,
} from "../hub/hubSettings.data.ts";
import FORTY_TWO_SVG from "../../assets/svg/42_Logo.svg?raw";
import ICON_SVG from "../../assets/svg/icon.svg?raw";
import X_SVG from "../../assets/svg/x.svg?raw";
import CHEVRON_DOWN_SVG from "../../assets/svg/chevron-down.svg?raw";
import CLOUD_SVG from "../../assets/svg/cloud-lucide.svg?raw";
import FRIENDS_SVG from "../../assets/svg/user-group.svg?raw";
import MARKS_SVG from "../../assets/svg/eval.svg?raw";
import CALENDAR_SVG from "../../assets/svg/calendar.svg?raw";
import STUDENTS_SVG from "../../assets/svg/graduation-cap.svg?raw";
import MOBILE_SVG from "../../assets/svg/smartphone.svg?raw";
import VISUALS_SVG from "../../assets/svg/palette.svg?raw";
import PRIVACY_SVG from "../../assets/svg/circle-question-mark.svg?raw";
import { lockPageScroll, unlockPageScroll } from "../../utils/modal-scroll-lock.ts";
import {
  applyCloudSettings,
  clearAuthFailed,
  fetchMySettings,
  getCloudLogin,
  loginWith42,
} from "../account/account.ts";
import { showConfirmDialog } from "../../utils/confirm-dialog.ts";
import { THEMES } from "../profile/theme/theme-manager.ts";
import { SANS_FONTS, DEFAULT_GENERAL_FONT } from "../../utils/fonts.ts";

const DIALOG_ID = "welcome-dialog";
const HOST_ID = "welcome-shadow-wrapper";
const STYLE_ID = "ft-welcome-style";

type ThemeMode = "dark" | "light" | "system";

interface WelcomeState {
  theme: ThemeMode;
  preset: string;
  font: string;
  connected: boolean;
  login: string | null;
  autoPush: boolean;
  busy: boolean;
  message: string;
  messageError: boolean;
  appearanceOpen: boolean;
  belgiumCampus: boolean;
}

function isLightPreset(preset: string): boolean {
  return preset === "light" || !!THEMES[preset]?.light;
}

function ensureGlobalStyle(): void {
  ensureDocumentStyle(
    STYLE_ID,
    `
    #${DIALOG_ID} {
      margin: auto;
      padding: 0;
      border: none;
      outline: none;
      border-radius: 1rem;
      background: transparent;
      width: min(760px, calc(100vw - 2rem));
      max-height: 92vh;
      overflow: hidden;
    }
    #${DIALOG_ID}::backdrop { background: rgba(0, 0, 0, 0.6); }
    #${DIALOG_ID}:focus,
    #${DIALOG_ID}:focus-visible { outline: none; }
  `,
  );
}

function themeOptions(): readonly FeatureCardOption[] {
  const def = HUB_SETTING_DEFS.appearance.find(
    (d) => d.key === "PROFILE_THEME_PRESET",
  );
  const options = def?.options ?? [];
  // The custom theme builder lives in the full settings; keep onboarding simple.
  return options.filter(
    (o, i) =>
      (o as { value?: string }).value !== "custom" &&
      !(
        (o as { divider?: boolean }).divider &&
        (options[i + 1] as { value?: string } | undefined)?.value === "custom"
      ),
  );
}

function fontOptions(): readonly (typeof SANS_FONTS)[number][] {
  return SANS_FONTS.filter((f) => f.id !== "file");
}

const UNLOCKED_FEATURES = [
  {
    icon: CLOUD_SVG,
    title: "Cloud sync",
    desc: "Settings across devices",
  },
  {
    icon: FRIENDS_SVG,
    title: "Friends",
    desc: "Levels, wallets & status",
  },
  {
    icon: MARKS_SVG,
    title: "Marks",
    desc: "Past projects & grades",
  },
  {
    icon: CALENDAR_SVG.replace("<svg", '<svg fill="currentColor"'),
    title: "Calendar",
    desc: "Your 42 events synced",
  },
  {
    icon: MOBILE_SVG,
    title: "Mobile app",
    desc: "Eval push notifications",
  },
  {
    icon: VISUALS_SVG.replace("<svg", '<svg fill="currentColor"'),
    title: "Visuals sync",
    desc: "Share avatar, banner, background & colors",
  },
] as const;

const STUDENTS_FEATURE = {
  icon: STUDENTS_SVG,
  title: "Students",
  desc: "Belgium campus directory",
} as const;

export async function openWelcome(): Promise<void> {
  document.getElementById(DIALOG_ID)?.remove();
  ensureGlobalStyle();

  const state: WelcomeState = {
    theme: "dark",
    preset: CONFIG_DEFAULT.PROFILE_THEME_PRESET,
    font: DEFAULT_GENERAL_FONT,
    connected: false,
    login: null,
    autoPush: false,
    busy: false,
    message: "",
    messageError: false,
    appearanceOpen: false,
    belgiumCampus: false,
  };

  async function refreshState() {
    const [
      savedTheme,
      savedPreset,
      savedFont,
      login,
      token,
      autoPush,
      campusId,
    ] = await Promise.all([
      getConfig("BETTER_INTRA_THEME"),
      getConfig("PROFILE_THEME_PRESET"),
      getConfig("GENERAL_FONT"),
      getCloudLogin(),
      getConfig("CLOUD_TOKEN"),
      getConfig("CLOUD_SYNC_ENABLED"),
      getConfig("CLUSTERS_CAMPUS"),
    ]);
    state.theme = (savedTheme as ThemeMode) || "dark";
    state.preset = savedPreset || CONFIG_DEFAULT.PROFILE_THEME_PRESET;
    state.font = savedFont || DEFAULT_GENERAL_FONT;
    state.connected = !!token && !!login;
    state.login = login;
    state.autoPush = autoPush === true;
    state.belgiumCampus = campusId === "12";
  }

  await refreshState();

  const options = themeOptions();
  const fonts = fontOptions();

  const dialog = document.createElement("dialog");
  dialog.id = DIALOG_ID;

  const host = document.createElement("div");
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });
  const container = document.createElement("div");
  container.className = "w-full h-full";
  shadow.appendChild(container);
  adoptShadowStyles(shadow);

  let resolveClosed!: () => void;
  const closed = new Promise<void>((r) => (resolveClosed = r));
  let finished = false;

  function previewTheme(): string {
    if (state.theme === "light") {
      return isLightPreset(state.preset) ? state.preset : "light";
    }
    if (state.theme === "dark") {
      return isLightPreset(state.preset) ? "dark" : state.preset;
    }
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (sysDark) return isLightPreset(state.preset) ? "dark" : state.preset;
    return isLightPreset(state.preset) ? state.preset : "light";
  }

  function save(key: string, value: unknown): Promise<void> {
    return chrome.storage.local.set({ [key]: value });
  }

  function update() {
    render(template(), container);
  }

  function template() {
    const theme = previewTheme();
    return html`
      <div
        data-theme=${theme}
        class="bg-base-100 text-base-content rounded-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div
          class="relative flex-none flex items-center justify-center gap-3 px-5 sm:px-6 py-4 border-b border-base-200 bg-base-100"
        >
          <div class="flex items-center gap-3">
            <div class="size-8 flex items-center justify-center text-primary">
              ${unsafeHTML(ICON_SVG)}
            </div>
            <div class="flex items-baseline gap-2">
              <h2 class="font-bold text-xl tracking-tight">Better Intra</h2>
              <a
                href="${HUB_INFO.github}/releases"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[14px] opacity-60 font-bold tracking-widest font-mono hover:opacity-100 transition-opacity"
              >
                v${HUB_INFO.version}
              </a>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-circle btn-ghost btn-sm absolute right-3 sm:right-4"
            aria-label="Close"
            @click=${() => close()}
          >
            ${unsafeHTML(X_SVG.replace("<svg", '<svg width="22" height="22"'))}
          </button>
        </div>

        <div
          class="p-4 sm:p-5 flex flex-col gap-4 flex-1 min-h-0 overflow-y-auto"
        >
          <section
            class="bg-base-200 shadow-sm rounded-xl p-4 sm:p-5 flex flex-col gap-3"
          >
            ${!state.connected
              ? html`<p class="text-sm opacity-60">
                  Connect to sync settings across devices and unlock friends
                  stats, marks, calendar and more.
                </p>`
              : ""}
            ${state.connected
              ? html`<div
                    class="bg-base-100 rounded-lg p-3 flex items-center justify-between gap-4 flex-wrap"
                  >
                    <p class="text-sm opacity-70">
                      Connected as
                      <span class="font-mono font-bold">${state.login}</span>.
                    </p>
                    <button
                      type="button"
                      class="btn btn-primary h-12 px-6 font-bold"
                      ?disabled=${state.busy}
                      @click=${() => handleRestore()}
                    >
                      Restore from cloud
                    </button>
                  </div>
                  <label
                    class="bg-base-100 rounded-lg p-3 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div class="flex flex-col">
                      <span class="text-sm font-medium">Auto push</span>
                      <span class="text-xs opacity-60"
                        >Push your settings automatically and merge them on
                        startup.</span
                      >
                    </div>
                    <input
                      type="checkbox"
                      class="toggle toggle-primary shrink-0"
                      .checked=${state.autoPush}
                      @change=${(e: Event) =>
                        setAutoPush((e.target as HTMLInputElement).checked)}
                    />
                  </label>`
              : html`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${[
                      ...UNLOCKED_FEATURES,
                      ...(state.belgiumCampus ? [STUDENTS_FEATURE] : []),
                    ].map(
                      (f) => html`<div
                        class="bg-base-100 rounded-lg p-2.5 flex items-center gap-2.5"
                      >
                        <span
                          class="size-8 shrink-0 rounded-lg bg-base-300/60 flex items-center justify-center text-primary [&_svg]:w-4 [&_svg]:h-4 [&_polygon]:fill-current"
                          >${unsafeHTML(f.icon)}</span
                        >
                        <div class="flex flex-col min-w-0">
                          <span class="text-xs font-semibold">${f.title}</span>
                          <span class="text-[11px] opacity-60 leading-tight"
                            >${f.desc}</span
                          >
                        </div>
                      </div>`,
                    )}
                  </div>
                  <button
                    type="button"
                    class="btn btn-primary h-12 w-full px-6 font-bold flex items-center justify-center gap-2"
                    ?disabled=${state.busy}
                    @click=${() => handleConnect()}
                  >
                    <span>Connect with</span>
                    <span
                      class="size-6 flex items-center [&_polygon]:fill-current"
                      >${unsafeHTML(FORTY_TWO_SVG)}</span
                    >
                  </button>`}
            ${state.message
              ? html`<div class="flex justify-center">
                  <span
                    class="badge badge-lg font-semibold ${state.messageError
                      ? "badge-error"
                      : "badge-success"}"
                  >
                    ${state.message}
                  </span>
                </div>`
              : ""}
          </section>

          <section
            class="bg-base-200 shadow-sm rounded-xl p-4 flex flex-col gap-3"
          >
            <div class="flex items-start gap-3">
              <span
                class="size-8 shrink-0 rounded-lg bg-base-300/60 flex items-center justify-center text-primary [&_svg]:w-4 [&_svg]:h-4"
                >${unsafeHTML(PRIVACY_SVG)}</span
              >
              <div class="flex flex-col gap-0.5 min-w-0">
                <p class="text-xs opacity-60 leading-relaxed">
                  Syncing is optional. Your settings and the data needed for
                  connected features are stored on our Cloudflare Worker, keyed
                  by a hash of your 42 login. Nothing is sold or shared with
                  advertisers.
                </p>
              </div>
            </div>
            <a
              class="badge badge-primary badge-lg font-semibold self-center"
              href="${HUB_INFO.github}/blob/main/PRIVACY.md"
              target="_blank"
              rel="noopener noreferrer"
              >Privacy policy</a
            >
          </section>

          <section class="bg-base-200 shadow-sm rounded-xl overflow-hidden">
            <button
              type="button"
              class="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left"
              aria-expanded=${String(state.appearanceOpen)}
              @click=${() => toggleAppearance()}
            >
              <div class="flex flex-col">
                <span class="text-base font-medium">Appearance</span>
                <span class="text-sm opacity-60 mt-1"
                  >Accent color and font.</span
                >
              </div>
              <span
                class="size-4 shrink-0 flex items-center justify-center transition-transform ${state.appearanceOpen
                  ? "rotate-180"
                  : ""} [&_svg]:w-full [&_svg]:h-full"
                >${unsafeHTML(CHEVRON_DOWN_SVG)}</span
              >
            </button>
            ${state.appearanceOpen
              ? html`<div class="px-4 pb-4 sm:px-5 sm:pb-5 flex flex-col gap-4">
                  <div class="bg-base-100 rounded-lg p-3 flex flex-col gap-2">
                    <span class="text-sm font-medium">Accent color</span>
                    <div class="flex flex-wrap gap-1">
                      ${options.map((o) => {
                        if ((o as { divider?: boolean }).divider) {
                          return html`<div
                            class="w-full h-px bg-base-300 my-1"
                          ></div>`;
                        }
                        if (o.label && !(o as { value?: string }).value) {
                          return html`<div
                            class="w-full text-xs font-bold uppercase opacity-50 pt-1"
                          >
                            ${o.label}
                          </div>`;
                        }
                        const hsl =
                          (o as { color?: string }).color ?? "199 89% 48%";
                        const selected =
                          String((o as { value?: string }).value) ===
                          String(state.preset);
                        const lightness = parseInt(hsl.split(" ")[2] ?? "50");
                        const textColor =
                          lightness > 50 ? "hsl(0 0% 10%)" : "hsl(0 0% 100%)";
                        return html`<button
                          type="button"
                          class="btn btn-sm flex-none"
                          aria-label=${o.label}
                          title=${o.label}
                          style="background-color: hsl(${hsl}); color: ${textColor}; border: 2px solid ${selected
                            ? "#fff"
                            : "transparent"}; outline: ${selected
                            ? `2px solid hsl(${hsl})`
                            : "none"}; outline-offset: 2px;"
                          @click=${() =>
                            setPreset(String((o as { value?: string }).value))}
                        >
                          ${o.label}
                        </button>`;
                      })}
                    </div>
                  </div>
                  <div class="bg-base-100 rounded-lg p-3 flex flex-col gap-2">
                    <span class="text-sm font-medium">Font</span>
                    <div class="flex flex-wrap gap-1">
                      ${fonts.map((f) => {
                        const selected = f.id === state.font;
                        const fontFamily = f.family
                          ? `"${f.family}", system-ui, sans-serif`
                          : "system-ui, sans-serif";
                        return html`<button
                          type="button"
                          class="btn btn-sm flex-none"
                          style="font-family: ${fontFamily}; font-size: 0.95rem; border: 2px solid ${selected
                            ? "var(--color-primary)"
                            : "transparent"};"
                          @click=${() => setFont(f.id)}
                        >
                          ${f.label}
                        </button>`;
                      })}
                    </div>
                  </div>
                </div>`
              : ""}
          </section>
        </div>

        <div
          class="flex-none p-4 px-5 sm:px-6 border-t border-base-200 bg-base-200/50 flex items-center justify-between gap-3 flex-wrap"
        >
          <button
            type="button"
            class="btn btn-ghost btn-sm sm:btn-md"
            @click=${() => openFullSettings()}
          >
            Open full settings
          </button>
          <div class="flex gap-2">
            <button type="button" class="btn btn-ghost" @click=${() => close()}>
              Skip tour
            </button>
            <button
              type="button"
              class="btn btn-primary font-bold"
              @click=${() => finishWithTour()}
            >
              Get started
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function toggleAppearance() {
    state.appearanceOpen = !state.appearanceOpen;
    update();
  }

  function setPreset(preset: string) {
    state.preset = preset;
    void save("PROFILE_THEME_PRESET", preset);
    state.theme = isLightPreset(preset) ? "light" : "dark";
    void save("BETTER_INTRA_THEME", state.theme);
    update();
  }

  function setFont(font: string) {
    state.font = font;
    void save("GENERAL_FONT", font);
    update();
  }

  function setAutoPush(value: boolean) {
    state.autoPush = value;
    void save("CLOUD_SYNC_ENABLED", value);
    update();
  }

  async function handleConnect() {
    state.busy = true;
    state.message = "Waiting for 42…";
    state.messageError = false;
    update();

    await loginWith42(async () => {
      await clearAuthFailed();
      await chrome.storage.local.remove(
        STATE_KEYS.PENDING_SETTINGS_RESTORE,
      );
      state.connected = true;
      state.login = await getCloudLogin();
      state.busy = false;
      state.message = "Connected! You can now restore your cloud settings.";
      state.messageError = false;
      update();
    });
  }

  async function handleRestore() {
    if (state.busy) return;
    const ok = await showConfirmDialog({
      title: "Restore from cloud",
      message: "Overwrite your local settings with your cloud backup?",
      confirmLabel: "Restore",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    state.busy = true;
    state.message = "";
    update();

    const settings = await fetchMySettings();
    if (!settings) {
      state.busy = false;
      state.message = "No cloud backup found for this account.";
      state.messageError = true;
      update();
      return;
    }
    await applyCloudSettings(settings);
    await chrome.storage.local.set({ [STATE_KEYS.PENDING_WELCOME]: true });
    window.location.reload();
  }

  async function openFullSettings() {
    close();
    const [{ openHubModal }, { getActiveFeatures }] = await Promise.all([
      import("../hub/hubSettings.ui.ts"),
      import("../hub/hubSettings.storage.ts"),
    ]);
    await openHubModal(await getActiveFeatures());
  }

  async function finishWithTour() {
    close();
    const { startTour } = await import("./tour.ts");
    await startTour();
  }

  const onStorage = (changes: Record<string, chrome.storage.StorageChange>) => {
    if (!("CLOUD_TOKEN" in changes) && !("CLOUD_LOGIN" in changes)) return;
    void (async () => {
      const login = await getCloudLogin();
      const token = await getConfig("CLOUD_TOKEN");
      if (!token || !login) return;
      await chrome.storage.local.remove(
        STATE_KEYS.PENDING_SETTINGS_RESTORE,
      );
      state.connected = true;
      state.login = login;
      state.busy = false;
      state.message = "Connected! You can now restore your cloud settings.";
      state.messageError = false;
      update();
    })();
  };
  chrome.storage.onChanged.addListener(onStorage);

  function close() {
    if (finished) return;
    finished = true;
    chrome.storage.onChanged.removeListener(onStorage);
    void chrome.storage.local.remove(STATE_KEYS.WELCOME_ACTIVE_UNTIL);
    unlockPageScroll();
    dialog.close();
    dialog.remove();
    resolveClosed();
  }

  render(template(), container);
  dialog.appendChild(host);
  document.body.appendChild(dialog);

  lockPageScroll();

  void chrome.storage.local.set({
    [STATE_KEYS.WELCOME_ACTIVE_UNTIL]: Date.now() + 10 * 60 * 1000,
  });
  window.addEventListener(
    "pagehide",
    () => {
      chrome.storage.onChanged.removeListener(onStorage);
      void chrome.storage.local.remove(STATE_KEYS.WELCOME_ACTIVE_UNTIL);
    },
    { once: true },
  );

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  dialog.showModal();

  return closed;
}
