import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { ref } from "lit-html/directives/ref.js";
import { getConfigMany, VISUAL_CLOUD_KEYS } from "../../config.ts";
import {
  fetchMySettings,
  loginWith42,
  clearAuthFailed,
  syncMyVisuals,
} from "../account/account.ts";
import {
  applyImgs,
  injectCustomStyles,
  getOriginalAvatarUrl,
  VisualUrls,
  BADGE_KEYFRAMES,
  usernameBadgeStylesheet,
} from "./visuals.ts";
import {
  getTitleBadges,
  applyBadgeLayout,
  refreshBadgeLayout,
} from "./badges.ts";
import { getEffectiveTheme, getIsLight } from "./theme/theme-manager.ts";
import { contrastRatio, ensureContrast } from "../../utils/color.ts";
import { adoptShadowStyles } from "../../utils/shadow-styles.ts";
import { bindTooltips } from "../../utils/tooltip.ts";
import { createSortable, moveItem } from "../../utils/sortable.ts";
import LINK_SVG from "../../assets/svg/link.svg?raw";
import GRIP_VERTICAL_SVG from "../../assets/svg/grip-vertical.svg?raw";
import EYE_SVG from "../../assets/svg/eye.svg?raw";
import X_SVG from "../../assets/svg/x.svg?raw";
import EYE_SLASH_SVG from "../../assets/svg/eye-slash.svg?raw";
import { renderAvatarEditor } from "./avatar-editor.ts";
import { uploadImage } from "./image-upload.ts";
import FORTY_TWO_SVG from "../../assets/svg/42_Logo.svg?raw";
import TRIANGLE_EXCLAMATION_SVG from "../../assets/svg/triangle-exclamation.svg?raw";

interface FormState {
  avatar: string;
  banner: string;
  bannerMode: string;
  bannerColor: string;
  background: string;
  backgroundMode: string;
  backgroundColor: string;
  avatarBg: string;
  avatarShape: "round" | "square";
  decoration: string;
  avatarPosX: number;
  avatarPosY: number;
  avatarScale: number;
  badgeBg: string;
  badgeOrder: string[];
  badgeWrap: boolean;
  badgeAlign: "left" | "center" | "right";
  badgeAfterAvatar: boolean;
  nameAlign: "left" | "center" | "right";
  usernameBadgeAlign: "left" | "center" | "right";
  usernameBadgeBg: string;
  usernameBadgeText: string;
  usernameBadgeBorder: string;
  usernameBadgeBorderWidth: number;
  usernameBadgeShape: "square" | "rounded" | "pill";
  usernameBadgeTitleNewline: boolean;
  usernameBadgeAnimation:
    | "none"
    | "glow"
    | "pulse"
    | "rainbow"
    | "shimmer"
    | "shimmer-reverse"
    | "shimmer-down"
    | "shimmer-up"
    | "shimmer-diagonal"
    | "float"
    | "wobble"
    | "bounce"
    | "heartbeat"
    | "shake"
    | "flash"
    | "rotate"
    | "gradient"
    | "ping"
    | "ants"
    | "conic"
    | "typewriter"
    | "marquee"
    | "neon"
    | "echo"
    | "softblur"
    | "elastic";
  usernameBadgePadding: number;
  uploading: string;
}

type ProfileTab = "avatar" | "banner" | "background" | "badges" | "username";

let activeTab: ProfileTab = "avatar";
let previewingOriginalAvatar = false;
let badgeSortable: { destroy: () => void } | null = null;

const clampBadgeNumber = (value: string | number): number => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(8, Math.max(0, num));
};

function renderNumberStepper(value: number, onChange: (value: number) => void) {
  return html`
    <div class="join w-full">
      <button
        type="button"
        class="btn join-item px-3 font-bold"
        aria-label="Decrease"
        @click="${() => onChange(clampBadgeNumber(value - 1))}"
      >
        −
      </button>
      <input
        type="number"
        min="0"
        max="8"
        step="1"
        class="input join-item ft-number-input flex-1 min-w-0 text-center"
        .value="${String(value)}"
        @input="${(e: Event) =>
          onChange(clampBadgeNumber((e.target as HTMLInputElement).value))}"
      />
      <button
        type="button"
        class="btn join-item px-3 font-bold"
        aria-label="Increase"
        @click="${() => onChange(clampBadgeNumber(value + 1))}"
      >
        +
      </button>
    </div>
  `;
}

function addToHistory(url: string, history: string[]): string[] {
  if (!url) return history;
  const filtered = history.filter((h) => h !== url);
  return [url, ...filtered].slice(0, 10);
}

function extractLabel(url: string): string {
  try {
    const u = new URL(url);
    const segs = u.pathname.split("/").filter(Boolean);
    const last = decodeURIComponent(segs[segs.length - 1] || "");
    if (last.length > 25) return last.slice(0, 22) + "...";
    if (last) return last;
  } catch {}
  return url.length > 25 ? url.slice(0, 22) + "..." : url;
}

function renderUrlHistory(
  history: string[],
  onSelect: (val: string) => void,
  onClear?: () => void,
) {
  if (history.length === 0) return html``;
  return html`
    <div class="flex flex-wrap gap-1 mt-2">
      ${history.map(
        (url) => html`
          <button
            type="button"
            class="rounded-lg border border-base-300 hover:border-accent"
            data-tip="${url}"
            @click="${() => onSelect(url)}"
            style="background-image: url(${url}); background-size: cover; background-position: center; width: 2rem; height: 2rem; flex-shrink: 0; border-radius: 0.5rem; cursor: pointer;"
          ></button>
        `,
      )}
      ${onClear
        ? html`<button
            type="button"
            class="rounded-lg border border-base-300 text-xs font-bold opacity-50 hover:opacity-100 hover:border-error"
            style="width: 2rem; height: 2rem; flex-shrink: 0; cursor: pointer; background: none;"
            data-tip="Clear history"
            @click=${onClear}
          >
            ✕
          </button>`
        : ""}
    </div>
  `;
}
function renderUrlField(
  id: string,
  label: string,
  value: string,
  onInput: (val: string) => void,
  history: string[] = [],
  uploadKey = "",
  uploading = "",
  onClearHistory?: () => void,
) {
  const isUploading = uploading === uploadKey;
  return html`
    <div class="form-control w-full">
      <label class="label py-1">
        <span class="opacity-80">${label}</span>
      </label>
      <div class="flex gap-2 items-stretch">
        <label
          class="input input-accent validator flex items-center gap-2 flex-1"
        >
          <span class="h-[1em] opacity-50 flex items-center justify-center"
            >${unsafeHTML(LINK_SVG)}</span
          >
          <input
            type="url"
            required
            placeholder="https://example.com/image.png"
            .value="${value}"
            pattern="^(https?://)?.*"
            class="grow"
            @input="${(e: Event) =>
              onInput((e.target as HTMLInputElement).value)}"
          />
        </label>
        <button
          type="button"
          class="btn btn-accent shrink-0"
          ?disabled="${isUploading}"
          id="${id}-upload-btn"
        >
          ${isUploading
            ? html`<span class="loading loading-spinner loading-xs"></span>`
            : "Upload"}
        </button>
      </div>
      ${renderUrlHistory(history, onInput, onClearHistory)}
    </div>
  `;
}

function renderModeRadios(
  name: string,
  currentValue: string,
  onChange: (val: string) => void,
) {
  const modes = ["fill", "fit", "stretch", "center", "tile"];
  return html`
    <div class="join w-full mt-4">
      ${modes.map(
        (m) =>
          html`<input
            type="radio"
            name="${name}"
            class="btn join-item flex-1"
            aria-label="${m.charAt(0).toUpperCase() + m.slice(1)}"
            value="${m}"
            ?checked="${currentValue === m}"
            @change="${(e: Event) =>
              onChange((e.target as HTMLInputElement).value)}"
          />`,
      )}
    </div>
  `;
}

function usernameBadgePreviewBadge(
  state: FormState,
): NonNullable<VisualUrls["usernameBadge"]> {
  return {
    bg: state.usernameBadgeBg,
    text: state.usernameBadgeText,
    border: state.usernameBadgeBorder,
    borderWidth: state.usernameBadgeBorderWidth,
    shape: state.usernameBadgeShape,
    titleNewline: state.usernameBadgeTitleNewline,
    animation: state.usernameBadgeAnimation,
    padding: state.usernameBadgePadding,
    align: state.usernameBadgeAlign,
  };
}

function renderPanelContent(
  state: FormState,
  currentTheme: string,
  onFormUpdate: (updates: Partial<FormState>) => void,
  history: { avatar: string[]; banner: string[]; background: string[] },
  onUpload: (key: string) => void,
  onClearHistory: (key: "avatar" | "banner" | "background") => void,
  isConnected: boolean,
  needsReconnect: boolean,
  onConnect: () => void,
  onTabChange: (tab: ProfileTab) => void,
  onToggleOriginalPreview: () => void,
) {
  const isTransparent = state.avatarBg === "transparent";

  const tabItems: { id: ProfileTab; label: string }[] = [
    { id: "avatar", label: "Avatar" },
    { id: "banner", label: "Banner" },
    { id: "background", label: "Background" },
    { id: "badges", label: "Badges" },
    { id: "username", label: "Username" },
  ];

  const avatarPanel = () => {
    const originalAvatarUrl = getOriginalAvatarUrl();
    const showingOriginal = previewingOriginalAvatar && !!originalAvatarUrl;
    return html`
      <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
        <div class="flex gap-5 items-start">
          <div class="flex-1 min-w-0">
            ${renderUrlField(
              "PROFILE_IMAGE_URL",
              "Image URL",
              state.avatar,
              (val) => onFormUpdate({ avatar: val }),
              history.avatar,
              "avatar",
              state.uploading,
              () => onClearHistory("avatar"),
            )}
            <div class="flex gap-2 items-center mt-2">
              <div class="join w-full">
                <input
                  type="radio"
                  name="PROFILE_AVATAR_BG_MODE"
                  class="btn join-item flex-1"
                  aria-label="Transparent"
                  value="transparent"
                  ?checked="${isTransparent}"
                  @change="${() => onFormUpdate({ avatarBg: "transparent" })}"
                />
                <input
                  type="radio"
                  name="PROFILE_AVATAR_BG_MODE"
                  class="btn join-item flex-1"
                  aria-label="Color"
                  value="custom"
                  ?checked="${!isTransparent}"
                  @change="${() => onFormUpdate({ avatarBg: "#00bcba" })}"
                />
              </div>
              <div
                id="ft-avatar-bg-color-wrap"
                class="${isTransparent ? "hidden" : ""}"
              >
                <input
                  type="color"
                  id="PROFILE_AVATAR_BG_COLOR"
                  class="input p-1 h-10 w-16"
                  .value="${isTransparent ? "#00bcba" : state.avatarBg}"
                  @input="${(e: Event) =>
                    onFormUpdate({
                      avatarBg: (e.target as HTMLInputElement).value,
                    })}"
                />
              </div>
            </div>
            <div class="pt-2">
              <span class="text-sm opacity-70">Shape</span>
              <div class="join w-full mt-1">
                <input
                  type="radio"
                  name="PROFILE_AVATAR_SHAPE"
                  class="btn join-item flex-1"
                  aria-label="Round"
                  value="round"
                  ?checked="${state.avatarShape === "round"}"
                  @change="${() => onFormUpdate({ avatarShape: "round" })}"
                />
                <input
                  type="radio"
                  name="PROFILE_AVATAR_SHAPE"
                  class="btn join-item flex-1"
                  aria-label="Square"
                  value="square"
                  ?checked="${state.avatarShape === "square"}"
                  @change="${() => onFormUpdate({ avatarShape: "square" })}"
                />
              </div>
            </div>
            <div class="pt-2">
              <span class="text-sm opacity-70">Border</span>
              <div class="join w-full mt-1">
                <input
                  type="radio"
                  name="PROFILE_DECORATION"
                  class="btn join-item flex-1"
                  aria-label="None"
                  value="none"
                  ?checked="${state.decoration === "none"}"
                  @change="${() => onFormUpdate({ decoration: "none" })}"
                />
                <input
                  type="radio"
                  name="PROFILE_DECORATION"
                  class="btn join-item flex-1"
                  aria-label="Solid"
                  value="solid"
                  ?checked="${state.decoration === "solid"}"
                  @change="${() => onFormUpdate({ decoration: "solid" })}"
                />
              </div>
            </div>
          </div>

          <div class="w-64 shrink-0 flex flex-col items-center">
            ${state.avatar
              ? renderAvatarEditor(
                  showingOriginal
                    ? {
                        url: originalAvatarUrl || state.avatar,
                        posX: 50,
                        posY: 50,
                        scale: 100,
                        bgColor: "transparent",
                        shape: "round",
                        decoration: "none",
                      }
                    : {
                        url: state.avatar,
                        posX: state.avatarPosX,
                        posY: state.avatarPosY,
                        scale: state.avatarScale,
                        bgColor: state.avatarBg,
                        shape: state.avatarShape,
                        decoration: state.decoration,
                      },
                  (changes) => {
                    const updates: Partial<FormState> = {};
                    if (changes.scale !== undefined)
                      updates.avatarScale = changes.scale;
                    if (changes.posX !== undefined)
                      updates.avatarPosX = changes.posX;
                    if (changes.posY !== undefined)
                      updates.avatarPosY = changes.posY;
                    onFormUpdate(updates);
                  },
                  {
                    showingOriginal,
                    onToggleOriginal: originalAvatarUrl
                      ? onToggleOriginalPreview
                      : undefined,
                  },
                )
              : html`<div
                  class="w-52 h-52 bg-base-300 flex items-center justify-center"
                  style="border-radius:${state.avatarShape === "square"
                    ? "0"
                    : "9999px"}"
                >
                  <span class="text-xs opacity-50">No avatar URL set</span>
                </div>`}
          </div>
        </div>
      </div>
    `;
  };

  const bannerPanel = () => html`
    <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
      <div
        class="text-sm font-semibold uppercase tracking-wider opacity-50 mb-3"
      >
        Banner
      </div>
      ${state.bannerColor
        ? ""
        : html`${renderUrlField(
            "PROFILE_BANNER_URL",
            "Image URL",
            state.banner,
            (val) => onFormUpdate({ banner: val }),
            history.banner,
            "banner",
            state.uploading,
            () => onClearHistory("banner"),
          )}
          ${renderModeRadios("PROFILE_BANNER_MODE", state.bannerMode, (val) =>
            onFormUpdate({ bannerMode: val }),
          )}`}
      ${state.bannerColor
        ? html`<div class="form-control w-full">
            <label class="label py-1">
              <span class="opacity-80">Color</span>
            </label>
            <input
              type="color"
              class="input w-full h-12 p-1"
              .value="${state.bannerColor}"
              @input="${(e: Event) =>
                onFormUpdate({
                  bannerColor: (e.target as HTMLInputElement).value,
                })}"
            />
          </div>`
        : ""}
      <div class="join w-full mt-2">
        <input
          type="radio"
          name="PROFILE_BANNER_TYPE"
          class="btn join-item flex-1"
          aria-label="Image"
          value="image"
          ?checked="${!state.bannerColor}"
          @change="${() => onFormUpdate({ bannerColor: "", banner: "" })}"
        />
        <input
          type="radio"
          name="PROFILE_BANNER_TYPE"
          class="btn join-item flex-1"
          aria-label="Color"
          value="color"
          ?checked="${state.bannerColor !== ""}"
          @change="${() =>
            onFormUpdate({ bannerColor: "#333333", banner: "" })}"
        />
      </div>
    </div>
  `;

  const backgroundPanel = () => html`
    <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
      <div
        class="text-sm font-semibold uppercase tracking-wider opacity-50 mb-3"
      >
        Background
      </div>
      ${state.backgroundColor
        ? ""
        : html`${renderUrlField(
            "PROFILE_BACKGROUND_URL",
            "Image URL",
            state.background,
            (val) => onFormUpdate({ background: val }),
            history.background,
            "background",
            state.uploading,
            () => onClearHistory("background"),
          )}
          ${renderModeRadios(
            "PROFILE_BACKGROUND_MODE",
            state.backgroundMode,
            (val) => onFormUpdate({ backgroundMode: val }),
          )}`}
      ${state.backgroundColor
        ? html`<div class="form-control w-full">
            <label class="label py-1">
              <span class="opacity-80">Color</span>
            </label>
            <input
              type="color"
              class="input w-full h-12 p-1"
              .value="${state.backgroundColor}"
              @input="${(e: Event) =>
                onFormUpdate({
                  backgroundColor: (e.target as HTMLInputElement).value,
                })}"
            />
          </div>`
        : ""}
      <div class="join w-full mt-2">
        <input
          type="radio"
          name="PROFILE_BACKGROUND_TYPE"
          class="btn join-item flex-1"
          aria-label="Image"
          value="image"
          ?checked="${!state.backgroundColor}"
          @change="${() =>
            onFormUpdate({ backgroundColor: "", background: "" })}"
        />
        <input
          type="radio"
          name="PROFILE_BACKGROUND_TYPE"
          class="btn join-item flex-1"
          aria-label="Color"
          value="color"
          ?checked="${state.backgroundColor !== ""}"
          @change="${() =>
            onFormUpdate({ backgroundColor: "#333333", background: "" })}"
        />
      </div>
    </div>
  `;

  const liveBadges = getTitleBadges(document).map((b) => b.title);
  const normalizedOrder = state.badgeOrder.filter((n) => !n.startsWith("-"));
  const knownHidden = new Set(
    state.badgeOrder
      .filter((n) => n.startsWith("-"))
      .map((n) => n.substring(1).trim().toLowerCase()),
  );
  const mergedTitles = [
    ...normalizedOrder,
    ...liveBadges.filter((t) => !normalizedOrder.includes(t)),
  ];
  const badgeTitles = mergedTitles.filter(
    (t, i) => mergedTitles.indexOf(t) === i,
  );

  const setBadgeHidden = (title: string, hidden: boolean) => {
    const clean = state.badgeOrder
      .filter((n) => n.trim().toLowerCase() !== title.toLowerCase())
      .filter((n) => n !== `-${title}` && n.substring(1) !== title);
    const next = [...clean];
    if (hidden) next.push(`-${title}`);
    else next.push(title);
    const idx = badgeTitles.indexOf(title);
    if (idx === -1) next.push(title);
    onFormUpdate({ badgeOrder: next });
  };

  const moveBadge = (from: number, to: number) => {
    if (from === to) return;
    const list = moveItem(badgeTitles, from, to);
    const hidden = badgeTitles
      .filter((t) => knownHidden.has(t.toLowerCase()))
      .map((t) => `-${t}`);
    onFormUpdate({ badgeOrder: [...list, ...hidden] });
  };

  const setupBadgeSortable = (el: Element | undefined) => {
    badgeSortable?.destroy();
    badgeSortable = null;
    if (!el) return;
    badgeSortable = createSortable(el as HTMLElement, {
      draggable: "[data-ft-draggable]",
      filter: ".line-through",
      onReorder: (from, to) => moveBadge(from, to),
    });
  };

  const usernamePanel = () => html`
    <div class="flex flex-col gap-3">
      <div
        class="rounded-box border border-base-300 bg-base-100/40 p-3 flex flex-col items-center"
      >
        <div class="py-1 flex items-center justify-center">
          <span id="ft-username-badge-preview" data-text="username">
            <span data-ft-marquee-inner>
              ${state.usernameBadgeTitleNewline
                ? html`username,<span style="display:block">Custom title</span>`
                : "username, Custom title"}
            </span>
          </span>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-3 items-start">
        <div class="flex flex-col gap-3">
          <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
            <div class="flex items-center justify-between mb-3">
              <div
                class="text-sm font-semibold uppercase tracking-wider opacity-50"
              >
                Colors
              </div>
              <button
                type="button"
                class="btn btn-outline btn-error btn-xs"
                @click="${() =>
                  onFormUpdate({
                    usernameBadgeBg: "",
                    usernameBadgeText: "",
                    usernameBadgeBorder: "",
                  })}"
              >
                Reset
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="form-control">
                <span class="text-sm opacity-70 pb-1">Background</span>
                <input
                  type="color"
                  class="input w-full h-12 p-1"
                  .value="${state.usernameBadgeBg || "#4352ff"}"
                  @input="${(e: Event) =>
                    onFormUpdate({
                      usernameBadgeBg: (e.target as HTMLInputElement).value,
                    })}"
                />
              </label>
              <label class="form-control">
                <span class="text-sm opacity-70 pb-1">Text</span>
                <input
                  type="color"
                  class="input w-full h-12 p-1"
                  .value="${state.usernameBadgeText || "#ffffff"}"
                  @input="${(e: Event) =>
                    onFormUpdate({
                      usernameBadgeText: (e.target as HTMLInputElement).value,
                    })}"
                />
              </label>
              <label class="form-control">
                <span class="text-sm opacity-70 pb-1">Border</span>
                <input
                  type="color"
                  class="input w-full h-12 p-1"
                  .value="${state.usernameBadgeBorder || "#4352ff"}"
                  @input="${(e: Event) =>
                    onFormUpdate({
                      usernameBadgeBorder: (e.target as HTMLInputElement).value,
                    })}"
                />
              </label>
            </div>
            ${(() => {
              const bg = state.usernameBadgeBg || "#4352ff";
              const text = state.usernameBadgeText || "#ffffff";
              const ratio = contrastRatio(text, bg);
              const adjusted = ensureContrast(text, bg);
              const tone =
                ratio >= 4.5
                  ? "bg-success"
                  : ratio >= 3
                    ? "bg-warning"
                    : "bg-error";
              return html`<p
                class="text-sm pt-2 flex items-center gap-2 flex-wrap"
              >
                <span
                  class="inline-block w-2.5 h-2.5 rounded-full shrink-0 ${tone}"
                ></span>
                <span
                  >Text contrast
                  <span class="font-semibold">${ratio.toFixed(1)}:1</span></span
                >
                ${adjusted === text
                  ? ""
                  : html`<span class="text-xs opacity-70"
                      >— renders as ${adjusted}</span
                    >`}
              </p>`;
            })()}
          </div>
          <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
            <div class="flex items-center justify-between mb-3">
              <div
                class="text-sm font-semibold uppercase tracking-wider opacity-50"
              >
                Shape &amp; size
              </div>
              <button
                type="button"
                class="btn btn-outline btn-error btn-xs"
                @click="${() =>
                  onFormUpdate({
                    usernameBadgeBorderWidth: 1,
                    usernameBadgePadding: 4,
                    usernameBadgeShape: "rounded",
                  })}"
              >
                Reset
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <label class="flex flex-col">
                <span class="text-sm opacity-70 pb-1 text-center"
                  >Border width</span
                >
                ${renderNumberStepper(state.usernameBadgeBorderWidth, (value) =>
                  onFormUpdate({ usernameBadgeBorderWidth: value }),
                )}
              </label>
              <label class="flex flex-col">
                <span class="text-sm opacity-70 pb-1 text-center">Padding</span>
                ${renderNumberStepper(state.usernameBadgePadding, (value) =>
                  onFormUpdate({ usernameBadgePadding: value }),
                )}
              </label>
              <label class="form-control col-span-2">
                <span class="text-sm opacity-70 pb-1">Corners</span>
                <div class="join w-full">
                  <input
                    type="radio"
                    name="PROFILE_USERNAME_BADGE_SHAPE"
                    class="btn join-item flex-1"
                    aria-label="Square"
                    value="square"
                    ?checked="${state.usernameBadgeShape === "square"}"
                    @change="${() =>
                      onFormUpdate({ usernameBadgeShape: "square" })}"
                  />
                  <input
                    type="radio"
                    name="PROFILE_USERNAME_BADGE_SHAPE"
                    class="btn join-item flex-1"
                    aria-label="Rounded"
                    value="rounded"
                    ?checked="${state.usernameBadgeShape === "rounded"}"
                    @change="${() =>
                      onFormUpdate({ usernameBadgeShape: "rounded" })}"
                  />
                  <input
                    type="radio"
                    name="PROFILE_USERNAME_BADGE_SHAPE"
                    class="btn join-item flex-1"
                    aria-label="Pill"
                    value="pill"
                    ?checked="${state.usernameBadgeShape === "pill"}"
                    @change="${() =>
                      onFormUpdate({ usernameBadgeShape: "pill" })}"
                  />
                </div>
              </label>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-3 self-stretch">
          <div
            class="rounded-box border border-base-300 bg-base-200/50 p-3 flex-1"
          >
            <div class="flex items-center justify-between mb-3">
              <div
                class="text-sm font-semibold uppercase tracking-wider opacity-50"
              >
                Layout &amp; motion
              </div>
              <button
                type="button"
                class="btn btn-outline btn-error btn-xs"
                @click="${() =>
                  onFormUpdate({
                    usernameBadgeTitleNewline: true,
                    usernameBadgeAnimation: "none",
                    usernameBadgeAlign: "left",
                    nameAlign: "left",
                  })}"
              >
                Reset
              </button>
            </div>
            <div class="flex flex-col gap-3">
              <label
                class="form-control flex-row items-center justify-between gap-2"
              >
                <span class="text-sm opacity-70">Title on new line</span>
                <input
                  type="checkbox"
                  class="toggle toggle-lg shrink-0"
                  .checked="${state.usernameBadgeTitleNewline}"
                  @change="${(e: Event) =>
                    onFormUpdate({
                      usernameBadgeTitleNewline: (e.target as HTMLInputElement)
                        .checked,
                    })}"
                />
              </label>
              <div class="flex flex-col gap-3">
                <label class="form-control">
                  <span class="text-sm opacity-70 pb-1">Name alignment</span>
                  <div class="join w-full">
                    <input
                      type="radio"
                      name="PROFILE_NAME_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Left"
                      value="left"
                      ?checked="${state.nameAlign === "left"}"
                      @change="${() => onFormUpdate({ nameAlign: "left" })}"
                    />
                    <input
                      type="radio"
                      name="PROFILE_NAME_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Center"
                      value="center"
                      ?checked="${state.nameAlign === "center"}"
                      @change="${() => onFormUpdate({ nameAlign: "center" })}"
                    />
                    <input
                      type="radio"
                      name="PROFILE_NAME_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Right"
                      value="right"
                      ?checked="${state.nameAlign === "right"}"
                      @change="${() => onFormUpdate({ nameAlign: "right" })}"
                    />
                  </div>
                </label>
                <label class="form-control">
                  <span class="text-sm opacity-70 pb-1"
                    >Username alignment</span
                  >
                  <div class="join w-full">
                    <input
                      type="radio"
                      name="PROFILE_USERNAME_BADGE_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Left"
                      value="left"
                      ?checked="${state.usernameBadgeAlign === "left"}"
                      @change="${() =>
                        onFormUpdate({ usernameBadgeAlign: "left" })}"
                    />
                    <input
                      type="radio"
                      name="PROFILE_USERNAME_BADGE_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Center"
                      value="center"
                      ?checked="${state.usernameBadgeAlign === "center"}"
                      @change="${() =>
                        onFormUpdate({ usernameBadgeAlign: "center" })}"
                    />
                    <input
                      type="radio"
                      name="PROFILE_USERNAME_BADGE_ALIGN"
                      class="btn join-item flex-1"
                      aria-label="Right"
                      value="right"
                      ?checked="${state.usernameBadgeAlign === "right"}"
                      @change="${() =>
                        onFormUpdate({ usernameBadgeAlign: "right" })}"
                    />
                  </div>
                </label>
              </div>
              <label class="form-control">
                <span class="text-sm opacity-70 pb-1">Animation</span>
                <select
                  class="select w-full"
                  @change="${(e: Event) =>
                    onFormUpdate({
                      usernameBadgeAnimation: (e.target as HTMLSelectElement)
                        .value as FormState["usernameBadgeAnimation"],
                    })}"
                >
                  ${(
                    [
                      ["none", "None"],
                      ["bounce", "Bounce"],
                      ["conic", "Conic border"],
                      ["echo", "Echo"],
                      ["elastic", "Elastic"],
                      ["flash", "Flash"],
                      ["float", "Float"],
                      ["glow", "Glow"],
                      ["gradient", "Gradient"],
                      ["heartbeat", "Heartbeat"],
                      ["ants", "Marching ants"],
                      ["marquee", "Marquee"],
                      ["neon", "Neon"],
                      ["ping", "Ping"],
                      ["pulse", "Pulse"],
                      ["rainbow", "Rainbow"],
                      ["rotate", "Rotate"],
                      ["shake", "Shake"],
                      ["shimmer-up", "Shimmer (bottom to top)"],
                      ["shimmer-diagonal", "Shimmer (diagonal)"],
                      ["shimmer-reverse", "Shimmer (left to right)"],
                      ["shimmer", "Shimmer (right to left)"],
                      ["shimmer-down", "Shimmer (top to bottom)"],
                      ["softblur", "Soft blur"],
                      ["typewriter", "Typewriter"],
                      ["wobble", "Wobble"],
                    ] as const
                  ).map(
                    ([value, label]) => html`
                      <option
                        value="${value}"
                        ?selected="${state.usernameBadgeAnimation === value}"
                      >
                        ${label}
                      </option>
                    `,
                  )}
                </select>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const badgesPanel = () => html`
    <div class="flex flex-col gap-3">
      <div class="flex gap-3 flex-col sm:flex-row">
        <div
          class="rounded-box border border-base-300 bg-base-200/50 p-3 flex-1 flex flex-col justify-center"
        >
          <div
            class="text-sm font-semibold uppercase tracking-wider opacity-50 mb-3"
          >
            Background color
          </div>
          <div class="form-control">
            <div class="flex gap-2 items-center">
              <input
                type="color"
                class="input w-full h-12 p-1"
                .value="${state.badgeBg || "#00babc"}"
                @input="${(e: Event) =>
                  onFormUpdate({
                    badgeBg: (e.target as HTMLInputElement).value,
                  })}"
              />
              <button
                type="button"
                class="btn btn-ghost shrink-0"
                @click="${() => onFormUpdate({ badgeBg: "" })}"
              >
                Default
              </button>
            </div>
          </div>
        </div>

        <div
          class="rounded-box border border-base-300 bg-base-200/50 p-3 flex-1 flex flex-col justify-center"
        >
          <div class="form-control">
            <label
              class="flex items-center justify-between cursor-pointer gap-2"
            >
              <span class="opacity-80">Wrap onto multiple lines</span>
              <input
                type="checkbox"
                class="toggle toggle-lg shrink-0"
                .checked="${state.badgeWrap}"
                @change="${(e: Event) =>
                  onFormUpdate({
                    badgeWrap: (e.target as HTMLInputElement).checked,
                  })}"
              />
            </label>
          </div>
        </div>

        <div
          class="rounded-box border border-base-300 bg-base-200/50 p-3 flex-1 flex flex-col justify-center"
        >
          <div
            class="text-sm font-semibold uppercase tracking-wider opacity-50 mb-3"
          >
            Alignment
          </div>
          <div class="join w-full">
            <input
              type="radio"
              name="PROFILE_BADGE_ALIGN"
              class="btn join-item flex-1"
              aria-label="Left"
              value="left"
              ?checked="${state.badgeAlign === "left"}"
              @change="${() => onFormUpdate({ badgeAlign: "left" })}"
            />
            <input
              type="radio"
              name="PROFILE_BADGE_ALIGN"
              class="btn join-item flex-1"
              aria-label="Center"
              value="center"
              ?checked="${state.badgeAlign === "center"}"
              @change="${() => onFormUpdate({ badgeAlign: "center" })}"
            />
            <input
              type="radio"
              name="PROFILE_BADGE_ALIGN"
              class="btn join-item flex-1"
              aria-label="Right"
              value="right"
              ?checked="${state.badgeAlign === "right"}"
              @change="${() => onFormUpdate({ badgeAlign: "right" })}"
            />
          </div>
          <label
            class="flex items-center justify-between gap-2 cursor-pointer mt-3"
          >
            <span class="text-xs opacity-70">Start after avatar</span>
            <input
              type="checkbox"
              class="toggle toggle-sm shrink-0"
              .checked="${state.badgeAfterAvatar}"
              @change="${(e: Event) =>
                onFormUpdate({
                  badgeAfterAvatar: (e.target as HTMLInputElement).checked,
                })}"
            />
          </label>
        </div>
      </div>

      <div class="rounded-box border border-base-300 bg-base-200/50 p-3">
        <div
          class="text-sm font-semibold uppercase tracking-wider opacity-50 mb-3"
        >
          Order & visibility
        </div>
        <div
          class="flex flex-wrap gap-3 items-center"
          ${ref(setupBadgeSortable)}
        >
          <span class="text-xs opacity-50 w-full pb-1"
            >Drag to reorder · click the eye to hide</span
          >
          ${badgeTitles.map((title, idx) => {
            const isHidden = knownHidden.has(title.toLowerCase());
            return html`
              <div
                class="btn border shadow-sm transition-all select-none gap-2 font-bold normal-case px-3 cursor-grab active:cursor-grabbing [&_svg]:fill-current ${isHidden
                  ? "opacity-30 line-through saturate-50 scale-95"
                  : ""}"
                data-ft-badge-idx="${idx}"
                data-ft-draggable="true"
              >
                <span
                  class="size-3 shrink-0 opacity-40 pointer-events-none flex items-center justify-center"
                  >${unsafeHTML(GRIP_VERTICAL_SVG)}</span
                >
                <button
                  type="button"
                  class="p-1 -ml-1 rounded hover:bg-black/10 transition-colors cursor-pointer flex items-center justify-center"
                  @click="${() => setBadgeHidden(title, !isHidden)}"
                  data-tip="${isHidden ? "Show badge" : "Hide badge"}"
                >
                  ${isHidden
                    ? html`<span
                        class="size-4 opacity-80 flex items-center justify-center"
                        >${unsafeHTML(EYE_SLASH_SVG)}</span
                      >`
                    : html`<span
                        class="size-4 opacity-60 flex items-center justify-center"
                        >${unsafeHTML(EYE_SVG)}</span
                      >`}
                </button>
                <span class="pointer-events-none">${title}</span>
              </div>
            `;
          })}
        </div>
      </div>
    </div>
  `;

  const panels: Record<ProfileTab, () => unknown> = {
    avatar: avatarPanel,
    banner: bannerPanel,
    background: backgroundPanel,
    badges: badgesPanel,
    username: usernamePanel,
  };

  return html`
    <style>
      :host {
        display: block;
      }
      ${BADGE_KEYFRAMES}
        ${usernameBadgeStylesheet(
          "#ft-username-badge-preview",
          usernameBadgePreviewBadge(state),
        )}
        .ft-number-input {
        appearance: textfield;
        -moz-appearance: textfield;
      }
      .ft-number-input::-webkit-outer-spin-button,
      .ft-number-input::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
    </style>
    <div
      data-theme="${currentTheme}"
      class="flex flex-col p-4 gap-3 bg-base-100 rounded-2xl"
    >
      <div class="flex justify-between items-center shrink-0">
        <button
          type="button"
          id="profile-reset-btn"
          class="btn btn-outline btn-error"
        >
          Reset
        </button>
        <button class="btn btn-circle btn-ghost" id="profile-close-btn">
          ${unsafeHTML(X_SVG.replace("<svg", '<svg width="22" height="22"'))}
        </button>
      </div>

      ${!isConnected
        ? html`
            <div
              class="flex flex-col items-center gap-4 py-12 px-6 text-center"
            >
              <p class="opacity-50 max-w-72 text-sm">
                ${needsReconnect
                  ? "Session expired. Reconnect to customize your profile pictures."
                  : "Connect your 42 account to customize your profile pictures."}
              </p>
              <button
                type="button"
                class="btn bg-[#00babc] text-white border-none hover:bg-[#1fd2d4] flex items-center justify-center gap-3 mt-2"
                style="height:3rem; min-width:15rem; font-size:1rem;"
                @click="${onConnect}"
              >
                <span class="font-bold tracking-wide"
                  >${needsReconnect ? "Reconnect" : "Connect with"}</span
                >
                <span
                  class="size-8 flex items-center justify-center [&_polygon]:fill-current"
                >
                  ${unsafeHTML(FORTY_TWO_SVG)}
                </span>
              </button>
            </div>
          `
        : html`
            <div role="tablist" class="tabs tabs-box shrink-0">
              ${tabItems.map(
                (tab) => html`
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${activeTab === tab.id}"
                    class="tab ${activeTab === tab.id ? "tab-active" : ""}"
                    @click="${() => onTabChange(tab.id)}"
                  >
                    ${tab.label}
                  </button>
                `,
              )}
            </div>

            <div
              role="tabpanel"
              style="min-height: 260px;"
              class="flex flex-col"
            >
              ${panels[activeTab]()}
            </div>

            <button
              id="profile-save"
              class="btn btn-success font-bold shrink-0"
            >
              Save Changes
            </button>
          `}
    </div>
  `;
}

export const createSettingsModal = async (
  onSaveCallback: (updatedVisuals: VisualUrls) => void,
) => {
  if (document.getElementById("profile-modal-host")) return;

  activeTab = "avatar";
  previewingOriginalAvatar = false;

  const {
    CLOUD_TOKEN: token,
    CLOUD_AUTH_FAILED: authFailedRaw,
    PROFILE_THEME_PRESET: presetKeyRaw,
  } = await getConfigMany([
    "CLOUD_TOKEN",
    "CLOUD_AUTH_FAILED",
    "PROFILE_THEME_PRESET",
  ] as const);
  const authFailed = !!authFailedRaw;
  const isConnected = !!token && !authFailed;
  const needsReconnect = !!token && authFailed;

  const presetKey = presetKeyRaw || "dark";
  const currentTheme =
    presetKey !== "dark" && presetKey !== "light"
      ? presetKey
      : await getEffectiveTheme();

  const dialog = Object.assign(document.createElement("dialog"), {
    id: "profile-modal-host",
    className: "bg-transparent backdrop:bg-black/50",
  });
  Object.assign(dialog.style, {
    marginTop: "auto",
    marginBottom: "5vh",
    width: "min(820px, calc(100dvw - 1.5rem))",
    maxHeight: "92vh",
    borderRadius: "1.5rem",
    overflowY: "auto",
    padding: "0",
  });

  const content = document.createElement("div");
  content.style.cssText = "width:100%;display:flex;flex-direction:column;";
  dialog.appendChild(content);
  document.body.appendChild(dialog);

  const shadow = content.attachShadow({ mode: "open" });
  bindTooltips(shadow, getIsLight);

  const skeleton = html`
    <style>
      :host {
        display: block;
      }
    </style>
    <div
      data-theme="${currentTheme}"
      class="flex flex-col p-4 gap-3 bg-base-100 rounded-2xl"
    >
      <div class="flex justify-between items-center">
        <div class="skeleton h-8 w-16"></div>
        <div class="skeleton h-8 w-8 rounded-full"></div>
      </div>
      <div class="flex gap-5">
        <div class="skeleton flex-1 h-64 rounded-xl"></div>
        <div class="skeleton flex-1 h-64 rounded-xl"></div>
      </div>
      <div class="flex gap-5">
        <div class="skeleton flex-1 h-48 rounded-xl"></div>
        <div class="skeleton flex-1 h-48 rounded-xl"></div>
      </div>
      <div class="skeleton h-12 w-full rounded-xl"></div>
    </div>
  `;

  render(skeleton, shadow);
  adoptShadowStyles(shadow);
  dialog.showModal();

  content.addEventListener("click", (e) => e.stopPropagation());
  dialog.addEventListener("close", () => {
    badgeSortable?.destroy();
    badgeSortable = null;
    dialog.remove();
  });
  dialog.addEventListener("click", () => dialog.close());

  if (isConnected) {
    const cloudSettings = await fetchMySettings();
    if (cloudSettings) {
      const visualData: Record<string, unknown> = {};
      for (const key of VISUAL_CLOUD_KEYS) {
        if (key in cloudSettings) {
          visualData[key] = (cloudSettings as Record<string, unknown>)[key];
        }
      }
      if (Object.keys(visualData).length > 0) {
        await chrome.storage.local.set(visualData);
      }
    }
  }

  const settings = await getConfigMany([
    "PROFILE_IMAGE_URL",
    "PROFILE_BANNER_URL",
    "PROFILE_BANNER_MODE",
    "PROFILE_BANNER_COLOR",
    "PROFILE_BACKGROUND_URL",
    "PROFILE_BACKGROUND_MODE",
    "PROFILE_BACKGROUND_COLOR",
    "PROFILE_AVATAR_BG",
    "PROFILE_AVATAR_SHAPE",
    "PROFILE_DECORATION",
    "PROFILE_AVATAR_POSITION_X",
    "PROFILE_AVATAR_POSITION_Y",
    "PROFILE_AVATAR_SCALE",
    "PROFILE_BADGE_BG",
    "PROFILE_BADGE_ORDER",
    "PROFILE_BADGE_WRAP",
    "PROFILE_BADGE_ALIGN",
    "PROFILE_BADGE_AFTER_AVATAR",
    "PROFILE_NAME_ALIGN",
    "PROFILE_USERNAME_BADGE_ALIGN",
    "PROFILE_USERNAME_BADGE_BG",
    "PROFILE_USERNAME_BADGE_TEXT",
    "PROFILE_USERNAME_BADGE_BORDER",
    "PROFILE_USERNAME_BADGE_BORDER_WIDTH",
    "PROFILE_USERNAME_BADGE_SHAPE",
    "PROFILE_USERNAME_BADGE_TITLE_NEWLINE",
    "PROFILE_USERNAME_BADGE_ANIMATION",
    "PROFILE_USERNAME_BADGE_PADDING",
    "PROFILE_IMAGE_HISTORY",
    "PROFILE_BANNER_HISTORY",
    "PROFILE_BACKGROUND_HISTORY",
  ] as const);

  const saved = {
    avatar: settings.PROFILE_IMAGE_URL,
    banner: settings.PROFILE_BANNER_URL,
    bannerMode: settings.PROFILE_BANNER_MODE || "fill",
    bannerColor: settings.PROFILE_BANNER_COLOR,
    background: settings.PROFILE_BACKGROUND_URL,
    backgroundMode: settings.PROFILE_BACKGROUND_MODE || "fill",
    backgroundColor: settings.PROFILE_BACKGROUND_COLOR,
    avatarBg: settings.PROFILE_AVATAR_BG,
    avatarShape: settings.PROFILE_AVATAR_SHAPE || "round",
    decoration: settings.PROFILE_DECORATION,
    avatarPosX: settings.PROFILE_AVATAR_POSITION_X,
    avatarPosY: settings.PROFILE_AVATAR_POSITION_Y,
    avatarScale: settings.PROFILE_AVATAR_SCALE,
    badgeBg: settings.PROFILE_BADGE_BG,
    badgeOrder: settings.PROFILE_BADGE_ORDER,
    badgeWrap: settings.PROFILE_BADGE_WRAP,
    badgeAlign: settings.PROFILE_BADGE_ALIGN,
    badgeAfterAvatar: settings.PROFILE_BADGE_AFTER_AVATAR,
    nameAlign: settings.PROFILE_NAME_ALIGN,
    usernameBadgeAlign: settings.PROFILE_USERNAME_BADGE_ALIGN,
    usernameBadgeBg: settings.PROFILE_USERNAME_BADGE_BG,
    usernameBadgeText: settings.PROFILE_USERNAME_BADGE_TEXT,
    usernameBadgeBorder: settings.PROFILE_USERNAME_BADGE_BORDER,
    usernameBadgeBorderWidth: settings.PROFILE_USERNAME_BADGE_BORDER_WIDTH,
    usernameBadgeShape: settings.PROFILE_USERNAME_BADGE_SHAPE,
    usernameBadgeTitleNewline: settings.PROFILE_USERNAME_BADGE_TITLE_NEWLINE,
    usernameBadgeAnimation: settings.PROFILE_USERNAME_BADGE_ANIMATION,
    usernameBadgePadding: settings.PROFILE_USERNAME_BADGE_PADDING,
  };

  const state: FormState = { ...saved, uploading: "" };

  const imgHistory = {
    avatar: settings.PROFILE_IMAGE_HISTORY,
    banner: settings.PROFILE_BANNER_HISTORY,
    background: settings.PROFILE_BACKGROUND_HISTORY,
  };

  if (saved.avatar)
    imgHistory.avatar = addToHistory(saved.avatar, imgHistory.avatar);
  if (saved.banner)
    imgHistory.banner = addToHistory(saved.banner, imgHistory.banner);
  if (saved.background)
    imgHistory.background = addToHistory(
      saved.background,
      imgHistory.background,
    );

  const close = () => {
    badgeSortable?.destroy();
    badgeSortable = null;
    dialog.close();
    dialog.remove();
  };

  const reset = async () => {
    if (!confirm("Reset visuals?")) return;
    await chrome.storage.local.remove([
      "PROFILE_IMAGE_URL",
      "PROFILE_BANNER_URL",
      "PROFILE_BANNER_MODE",
      "PROFILE_BANNER_COLOR",
      "PROFILE_BACKGROUND_URL",
      "PROFILE_BACKGROUND_MODE",
      "PROFILE_BACKGROUND_COLOR",
      "PROFILE_AVATAR_BG",
      "PROFILE_DECORATION",
      "PROFILE_AVATAR_POSITION_X",
      "PROFILE_AVATAR_POSITION_Y",
      "PROFILE_AVATAR_SCALE",
      "PROFILE_BADGE_BG",
      "PROFILE_BADGE_ORDER",
      "PROFILE_BADGE_WRAP",
      "PROFILE_BADGE_ALIGN",
      "PROFILE_BADGE_AFTER_AVATAR",
      "PROFILE_NAME_ALIGN",
      "PROFILE_USERNAME_BADGE_ALIGN",
      "PROFILE_USERNAME_BADGE_BG",
      "PROFILE_USERNAME_BADGE_TEXT",
      "PROFILE_USERNAME_BADGE_BORDER",
      "PROFILE_USERNAME_BADGE_BORDER_WIDTH",
      "PROFILE_USERNAME_BADGE_SHAPE",
      "PROFILE_USERNAME_BADGE_TITLE_NEWLINE",
      "PROFILE_USERNAME_BADGE_ANIMATION",
      "PROFILE_USERNAME_BADGE_PADDING",
    ]);
    close();
    location.reload();
  };

  const handleConnect42 = () => {
    loginWith42(async () => {
      await clearAuthFailed();
      window.location.reload();
    });
  };

  const showAlert = (message: string) => {
    const existing = document.getElementById("ft-alert-host");
    if (existing) existing.remove();

    const dlg = Object.assign(document.createElement("dialog"), {
      id: "ft-alert-host",
      className: "bg-transparent backdrop:bg-black/50",
    });
    Object.assign(dlg.style, {
      padding: "0",
      borderRadius: "1rem",
      maxWidth: "24rem",
    });

    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });

    render(
      html`
        <div
          data-theme="${currentTheme}"
          class="p-6 bg-base-100 rounded-2xl flex flex-col gap-4 text-center"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-lg">Better Intra</h3>
            <span
              class="w-8 h-8 [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current text-red-500"
              >${unsafeHTML(TRIANGLE_EXCLAMATION_SVG)}</span
            >
          </div>
          <p class="opacity-70 text-sm">${message}</p>
          <button
            class="btn btn-primary"
            @click="${() => {
              dlg.close();
              dlg.remove();
            }}"
          >
            OK
          </button>
        </div>
      `,
      shadow,
    );
    adoptShadowStyles(shadow);

    dlg.appendChild(host);
    document.body.appendChild(dlg);
    dlg.showModal();
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) {
        dlg.close();
        dlg.remove();
      }
    });
  };

  const handleFormUpdate = (updates: Partial<FormState>) => {
    Object.assign(state, updates);
    liveApplyBannerBg(state);
    rerender();
  };

  const handleClearHistory = async (
    key: "avatar" | "banner" | "background",
  ) => {
    const historyKey =
      key === "avatar"
        ? "PROFILE_IMAGE_HISTORY"
        : key === "banner"
          ? "PROFILE_BANNER_HISTORY"
          : "PROFILE_BACKGROUND_HISTORY";
    imgHistory[key] = [];
    await chrome.storage.local.set({ [historyKey]: [] });
    rerender();
  };

  const handleUpload = async (key: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 7 * 1024 * 1024) {
        showAlert("File too large. Maximum size is 7 MB.");
        return;
      }
      if (!file.type.startsWith("image/")) {
        showAlert("Only image files are allowed.");
        return;
      }
      if (state.uploading) return;
      state.uploading = key;
      rerender();
      try {
        const url = await uploadImage(file);
        const updates: Partial<FormState> = {};
        if (key === "avatar") updates.avatar = url;
        else if (key === "banner") updates.banner = url;
        else if (key === "background") updates.background = url;
        handleFormUpdate(updates);
      } catch (e) {
        showAlert(`Upload failed: ${(e as Error).message}`);
      } finally {
        state.uploading = "";
        rerender();
      }
    };
    input.click();
  };

  const rerender = () => {
    render(
      renderPanelContent(
        state,
        currentTheme,
        handleFormUpdate,
        imgHistory,
        handleUpload,
        handleClearHistory,
        isConnected,
        needsReconnect,
        handleConnect42,
        (tab) => {
          activeTab = tab;
          rerender();
        },
        () => {
          previewingOriginalAvatar = !previewingOriginalAvatar;
          rerender();
        },
      ),
      shadow,
    );
    adoptShadowStyles(shadow);
    bindButtons(shadow, close, reset);
    if (isConnected) bindUploadButtons(shadow, handleUpload);
  };

  injectCustomStyles();
  rerender();

  if (isConnected) {
    shadow
      .querySelector("#profile-save")
      ?.addEventListener("click", async () => {
        const batchData: Record<string, string | number | boolean | string[]> =
          {};
        const keysToRemove: string[] = [];

        if (!state.avatar) {
          keysToRemove.push("PROFILE_IMAGE_URL");
        } else {
          batchData["PROFILE_IMAGE_URL"] = state.avatar;
        }

        if (!state.banner) {
          keysToRemove.push("PROFILE_BANNER_URL", "PROFILE_BANNER_MODE");
        } else {
          batchData["PROFILE_BANNER_URL"] = state.banner;
          batchData["PROFILE_BANNER_MODE"] = state.bannerMode;
        }

        if (!state.bannerColor) {
          keysToRemove.push("PROFILE_BANNER_COLOR");
        } else {
          batchData["PROFILE_BANNER_COLOR"] = state.bannerColor;
        }

        if (!state.background) {
          keysToRemove.push(
            "PROFILE_BACKGROUND_URL",
            "PROFILE_BACKGROUND_MODE",
          );
        } else {
          batchData["PROFILE_BACKGROUND_URL"] = state.background;
          batchData["PROFILE_BACKGROUND_MODE"] = state.backgroundMode;
        }

        if (!state.backgroundColor) {
          keysToRemove.push("PROFILE_BACKGROUND_COLOR");
        } else {
          batchData["PROFILE_BACKGROUND_COLOR"] = state.backgroundColor;
        }

        batchData["PROFILE_AVATAR_BG"] = state.avatarBg;
        batchData["PROFILE_AVATAR_SHAPE"] = state.avatarShape;
        batchData["PROFILE_DECORATION"] = state.decoration;
        batchData["PROFILE_AVATAR_POSITION_X"] = state.avatarPosX;
        batchData["PROFILE_AVATAR_POSITION_Y"] = state.avatarPosY;
        batchData["PROFILE_AVATAR_SCALE"] = state.avatarScale;

        if (!state.badgeBg) {
          keysToRemove.push("PROFILE_BADGE_BG");
        } else {
          batchData["PROFILE_BADGE_BG"] = state.badgeBg;
        }

        batchData["PROFILE_BADGE_ORDER"] = state.badgeOrder;
        batchData["PROFILE_BADGE_WRAP"] = state.badgeWrap;
        batchData["PROFILE_BADGE_ALIGN"] = state.badgeAlign;
        batchData["PROFILE_BADGE_AFTER_AVATAR"] = state.badgeAfterAvatar;
        batchData["PROFILE_NAME_ALIGN"] = state.nameAlign;
        batchData["PROFILE_USERNAME_BADGE_ALIGN"] = state.usernameBadgeAlign;

        if (!state.usernameBadgeBg) {
          keysToRemove.push("PROFILE_USERNAME_BADGE_BG");
        } else {
          batchData["PROFILE_USERNAME_BADGE_BG"] = state.usernameBadgeBg;
        }
        if (!state.usernameBadgeText) {
          keysToRemove.push("PROFILE_USERNAME_BADGE_TEXT");
        } else {
          // Never persist an unreadable pair: the badge clamps at render time,
          // but the stored/synced config should already be legible.
          batchData["PROFILE_USERNAME_BADGE_TEXT"] = ensureContrast(
            state.usernameBadgeText,
            state.usernameBadgeBg || "#4352ff",
          );
        }
        if (!state.usernameBadgeBorder) {
          keysToRemove.push("PROFILE_USERNAME_BADGE_BORDER");
        } else {
          batchData["PROFILE_USERNAME_BADGE_BORDER"] =
            state.usernameBadgeBorder;
        }
        batchData["PROFILE_USERNAME_BADGE_BORDER_WIDTH"] =
          state.usernameBadgeBorderWidth;
        batchData["PROFILE_USERNAME_BADGE_SHAPE"] = state.usernameBadgeShape;
        batchData["PROFILE_USERNAME_BADGE_TITLE_NEWLINE"] =
          state.usernameBadgeTitleNewline;
        batchData["PROFILE_USERNAME_BADGE_ANIMATION"] =
          state.usernameBadgeAnimation;
        batchData["PROFILE_USERNAME_BADGE_PADDING"] =
          state.usernameBadgePadding;

        if (Object.keys(batchData).length > 0)
          await chrome.storage.local.set(batchData as Record<string, unknown>);
        if (keysToRemove.length > 0)
          await chrome.storage.local.remove(keysToRemove);

        imgHistory.avatar = addToHistory(state.avatar, imgHistory.avatar);
        imgHistory.banner = addToHistory(state.banner, imgHistory.banner);
        imgHistory.background = addToHistory(
          state.background,
          imgHistory.background,
        );
        await chrome.storage.local.set({
          PROFILE_IMAGE_HISTORY: imgHistory.avatar,
          PROFILE_BANNER_HISTORY: imgHistory.banner,
          PROFILE_BACKGROUND_HISTORY: imgHistory.background,
        });

        const updatedVisuals: VisualUrls = {
          avatar: state.avatar || "",
          banner: state.banner || "",
          bannerMode: state.bannerMode || "fill",
          bannerColor: state.bannerColor || "",
          background: state.background || "",
          backgroundMode: state.backgroundMode || "fill",
          backgroundColor: state.backgroundColor || "",
          avatarBg: state.avatarBg,
          avatarShape: state.avatarShape,
          decoration: state.decoration,
          avatarPosX: state.avatarPosX,
          avatarPosY: state.avatarPosY,
          avatarScale: state.avatarScale,
          badgeBg: state.badgeBg || "",
          nameAlign: state.nameAlign,
          usernameBadge: {
            bg: state.usernameBadgeBg,
            text: state.usernameBadgeText,
            border: state.usernameBadgeBorder,
            borderWidth: state.usernameBadgeBorderWidth,
            shape: state.usernameBadgeShape,
            titleNewline: state.usernameBadgeTitleNewline,
            animation: state.usernameBadgeAnimation,
            padding: state.usernameBadgePadding,
            align: state.usernameBadgeAlign,
          },
        };

        try {
          await syncMyVisuals(updatedVisuals);
        } catch (e) {
          console.error("Failed to sync visuals:", e);
        }
        onSaveCallback(updatedVisuals);
        refreshBadgeLayout();
        close();
      });
  }
};

function liveApplyBannerBg(state: FormState) {
  applyImgs({
    avatar: "",
    banner: state.bannerColor ? "" : state.banner,
    bannerMode: state.bannerMode,
    bannerColor: state.bannerColor,
    background: state.backgroundColor ? "" : state.background,
    backgroundMode: state.backgroundMode,
    backgroundColor: state.backgroundColor,
    avatarBg: state.avatarBg,
    decoration: state.decoration,
    badgeBg: state.badgeBg,
    nameAlign: state.nameAlign,
    usernameBadge: {
      bg: state.usernameBadgeBg,
      text: state.usernameBadgeText,
      border: state.usernameBadgeBorder,
      borderWidth: state.usernameBadgeBorderWidth,
      shape: state.usernameBadgeShape,
      titleNewline: state.usernameBadgeTitleNewline,
      animation: state.usernameBadgeAnimation,
      padding: state.usernameBadgePadding,
      align: state.usernameBadgeAlign,
    },
  });
  applyBadgeLayout(document, {
    order: state.badgeOrder,
    wrap: state.badgeWrap,
    align: state.badgeAlign,
    afterAvatar: state.badgeAfterAvatar,
  });
}

function bindButtons(shadow: ShadowRoot, close: () => void, reset: () => void) {
  const resetBtn = shadow.querySelector(
    "#profile-reset-btn",
  ) as HTMLElement | null;
  const closeBtn = shadow.querySelector(
    "#profile-close-btn",
  ) as HTMLElement | null;
  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.addEventListener("click", reset);
    resetBtn.dataset.bound = "1";
  }
  if (closeBtn && !closeBtn.dataset.bound) {
    closeBtn.addEventListener("click", close);
    closeBtn.dataset.bound = "1";
  }
}

function bindUploadButtons(
  shadow: ShadowRoot,
  onUpload: (key: string) => void,
) {
  const ids = [
    { id: "PROFILE_IMAGE_URL-upload-btn", key: "avatar" },
    { id: "PROFILE_BANNER_URL-upload-btn", key: "banner" },
    { id: "PROFILE_BACKGROUND_URL-upload-btn", key: "background" },
  ];
  for (const { id, key } of ids) {
    const btn = shadow.querySelector(`#${id}`) as HTMLElement | null;
    if (btn && !btn.dataset.bound) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        onUpload(key);
      });
      btn.dataset.bound = "1";
    }
  }
}
