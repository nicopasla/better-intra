import LOG_OUT_SVG from "../../assets/svg/log-out.svg?raw";
import BUG_SVG from "../../assets/svg/bug.svg?raw";
import { setLocallyDisabled } from "../beta/features.ts";

/**
 * Small floating chip shown on every page for v2 beta users: they can restore
 * Intra's original pages on this device, and switch the beta back on later.
 */

const STYLE_ID = "ft-beta-toggle-styles";

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
.ft-beta-actions {
  position: fixed;
  right: 14px;
  bottom: 14px;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  gap: 8px;
}
.ft-beta-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  background: #1e212a;
  color: #f2f4f8;
  font: 700 13px/1.2 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.32);
  cursor: pointer;
  opacity: 0.92;
  transition: opacity 120ms ease, transform 120ms ease;
}
.ft-beta-toggle:hover {
  opacity: 1;
  transform: translateY(-1px);
}
.ft-beta-toggle--green {
  background: #1f9d55;
  border-color: rgba(255, 255, 255, 0.24);
}
.ft-beta-toggle--danger {
  background: #d8636f;
  border-color: rgba(255, 255, 255, 0.24);
}
.ft-beta-toggle--report {
  background: #2563eb;
  border-color: rgba(255, 255, 255, 0.24);
}
.ft-beta-toggle--icon {
  padding: 0;
  width: 34px;
  height: 34px;
  justify-content: center;
}
.ft-beta-icon {
  display: inline-flex;
  flex: none;
  width: 16px;
  height: 16px;
}
.ft-beta-icon svg {
  width: 100%;
  height: 100%;
}
.ft-beta-toggle:hover {
  opacity: 1;
}
/* Bootstrap marks the body while a dialog is open: the chip would float over
   the modal, so hide it until the dialog closes. */
body.modal-open .ft-beta-actions {
  display: none;
}
/* Classic Friends widget (floating FAB) sits bottom-right: sit to the left
   of it, vertically centred, instead of covering the Friends button. */
body:has(#friends-widget-host:not([data-ft-rail])) .ft-beta-actions {
  bottom: clamp(30px, calc(3vw + 6px), 42px);
  right: calc(24px + clamp(48px, 6vw, 72px) + 12px);
}
@media (max-width: 520px) {
  body:has(#friends-widget-host:not([data-ft-rail])) .ft-beta-actions {
    bottom: 22px;
    right: calc(16px + clamp(48px, 6vw, 72px) + 12px);
  }
}
`;
  (document.head || document.documentElement).appendChild(style);
}

function parseSvg(raw: string): SVGElement {
  const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
  return document.importNode(doc.documentElement, true) as unknown as SVGElement;
}

function makeButton(
  id: string,
  label: string,
  title: string,
  opts: { green?: boolean; danger?: boolean; icon?: string } = {},
): HTMLButtonElement {
  injectStyles();
  const button = document.createElement("button");
  button.id = id;
  button.type = "button";
  button.className = `ft-beta-toggle${opts.danger ? " ft-beta-toggle--danger" : opts.green ? " ft-beta-toggle--green" : ""}`;
  button.title = title;
  if (opts.icon) {
    const icon = document.createElement("span");
    icon.className = "ft-beta-icon";
    icon.appendChild(parseSvg(opts.icon));
    button.appendChild(icon);
  }
  if (label) {
    const text = document.createElement("span");
    text.textContent = label;
    button.appendChild(text);
  }
  return button;
}

const ACTIONS_ID = "ft-beta-actions";
const REPORT_ID = "ft-beta-report";
const FEEDBACK_URL = "https://github.com/nicopasla/better-intra/issues/new";

let keptActions: HTMLElement | null = null;
let keepAlive: MutationObserver | null = null;

/** Keep the chip row attached when Intra/React replaces parts of the page. */
function keepAttached(actions: HTMLElement): void {
  keptActions = actions;
  if (keepAlive) return;
  keepAlive = new MutationObserver(() => {
    if (!keptActions || keptActions.isConnected) return;
    if (document.getElementById(ACTIONS_ID)) return;
    (document.body ?? document.documentElement).appendChild(keptActions);
  });
  keepAlive.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

function ensureActions(): HTMLElement {
  injectStyles();
  let actions = document.getElementById(ACTIONS_ID);
  if (!actions) {
    actions = document.createElement("div");
    actions.id = ACTIONS_ID;
    actions.className = "ft-beta-actions";
  }
  (document.body ?? document.documentElement).appendChild(actions);
  keepAttached(actions);
  return actions;
}

function openReport(): void {
  const params = new URLSearchParams({
    title: "[v2 beta] ",
    body: [
      "**Page:** " + window.location.href,
      "**Extension version:** v" + __APP_VERSION__,
      "",
      "**What went wrong?**",
      "",
    ].join("\n"),
  });
  window.open(
    `${FEEDBACK_URL}?${params.toString()}`,
    "_blank",
    "noopener,noreferrer",
  );
}

function reportButton(): HTMLButtonElement {
  const existing = document.getElementById(
    REPORT_ID,
  ) as HTMLButtonElement | null;
  if (existing) return existing;
  const button = makeButton(
    REPORT_ID,
    "",
    "Report an issue with the v2 beta",
    { icon: BUG_SVG },
  );
  button.classList.add("ft-beta-toggle--report", "ft-beta-toggle--icon");
  button.setAttribute("aria-label", "Report an issue with the v2 beta");
  button.addEventListener("click", openReport);
  return button;
}

/** "Original page": opt this device out of the v2 beta and reload. */
export function initRestoreButton(): void {
  // Only one chip at a time: drop the "Beta" one if it is still around.
  document.getElementById("ft-beta-enable")?.remove();
  const actions = ensureActions();
  const existing = document.getElementById(
    "ft-beta-restore",
  ) as HTMLButtonElement | null;
  if (existing?.isConnected) {
    actions.prepend(reportButton());
    return;
  }
  const button =
    existing ??
    makeButton(
      "ft-beta-restore",
      "Beta",
      "Leave the Better Intra v2 beta on this device",
      { danger: true, icon: LOG_OUT_SVG },
    );
  if (!existing) {
    button.addEventListener("click", () => {
      void setLocallyDisabled("v2", true).then(() =>
        window.location.reload(),
      );
    });
  }
  actions.appendChild(button);
  actions.prepend(reportButton());
}

/** "Beta": switch the v2 beta back on for this device. */
export function initEnableButton(): void {
  // And drop the "Original page" chip if it outlived a state change.
  document.getElementById("ft-beta-restore")?.remove();
  const actions = ensureActions();
  const existing = document.getElementById(
    "ft-beta-enable",
  ) as HTMLButtonElement | null;
  if (existing?.isConnected) {
    actions.prepend(reportButton());
    return;
  }
  const button =
    existing ??
    makeButton(
      "ft-beta-enable",
      "Beta",
      "Enable the Better Intra v2 beta on this device",
      { green: true },
    );
  if (!existing) {
    button.addEventListener("click", () => {
      void setLocallyDisabled("v2", false).then(() =>
        window.location.reload(),
      );
    });
  }
  actions.appendChild(button);
  actions.prepend(reportButton());
}
