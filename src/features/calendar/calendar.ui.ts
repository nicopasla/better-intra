import { html, render } from "lit-html";
import { WORKER_URL, workerFetch } from "../../utils/worker.ts";
import { ref } from "lit-html/directives/ref.js";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { hashLogin } from "../../utils/crypto.ts";
import { generateQrDataUrl } from "./qr.ts";
import CALENDAR_PLUS_SVG from "../../assets/svg/calendar-plus.svg?raw";
import COPY_SVG from "../../assets/svg/copy.svg?raw";

const TOKEN_KEY = "CALENDAR_SYNC_TOKEN";

const icon = (raw: string, size: number) =>
  unsafeHTML(raw.replace("<svg", `<svg width="${size}" height="${size}"`));

function calUrl(token: string): string {
  return `https://${WORKER_URL.replace("https://", "")}/calendar/${token}.ics`;
}

export function renderCalendarPanel() {
  return html`<div ${ref(renderPanel)} class="col-span-full"></div>`;
}

function renderPanel(el: Element | undefined) {
  if (!el) return;
  const container = el as HTMLElement;

  let token: string | undefined;
  let error = "";

  const draw = () => {
    const qrDataUrl = token ? generateQrDataUrl(calUrl(token), 200) : "";

    render(
      html`
        <div class="bg-base-200 shadow-sm col-span-full rounded-xl p-4">
          <div class="text-base font-medium flex items-center gap-2">
            <span class="size-5 flex items-center justify-center"
              >${icon(CALENDAR_PLUS_SVG, 20)}</span
            >
            <span>Calendar Sync</span>
          </div>
          <p class="text-sm opacity-60 mt-1 mb-4">
            Subscribe to your upcoming 42 events in any calendar app. Your
            calendar auto-syncs every time you visit your profile.
          </p>

          ${token
            ? html`
                <div class="flex flex-col sm:flex-row items-center gap-5">
                  <img
                    src="${qrDataUrl}"
                    alt="Calendar QR code"
                    width="180"
                    height="180"
                    class="rounded-lg bg-white p-2"
                  />
                  <div class="flex-1 flex flex-col gap-3 w-full">
                    <div class="bg-base-100 rounded-lg p-2.5 flex items-center gap-2">
                      <code class="text-xs flex-1 break-all select-all"
                        >${calUrl(token)}</code
                      >
                      <button
                        type="button"
                        class="btn btn-sm btn-square shrink-0"
                        @click="${async () => {
                          await navigator.clipboard.writeText(calUrl(token!));
                        }}"
                        data-tip="Copy link"
                      >
                        <span class="size-4 flex items-center justify-center"
                          >${icon(COPY_SVG, 16)}</span
                        >
                      </button>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div class="bg-base-100 rounded-lg p-2.5">
                        <span class="font-semibold">Apple Calendar</span>
                        <p class="opacity-60 mt-0.5">
                          Scan the QR code or File → New Subscription
                        </p>
                      </div>
                      <div class="bg-base-100 rounded-lg p-2.5">
                        <span class="font-semibold">Google Calendar</span>
                        <p class="opacity-60 mt-0.5">
                          Settings → Add → From URL
                        </p>
                      </div>
                      <div class="bg-base-100 rounded-lg p-2.5">
                        <span class="font-semibold">Outlook</span>
                        <p class="opacity-60 mt-0.5">
                          Add calendar → Subscribe
                        </p>
                      </div>
                      <div
                        class="bg-base-100 rounded-lg p-2.5 flex flex-wrap items-center justify-start gap-2"
                      >
                        <button
                          type="button"
                          class="btn btn-primary btn-sm gap-2"
                          @click="${handleGenerate}"
                        >
                          <span class="size-4 flex items-center justify-center"
                            >${icon(CALENDAR_PLUS_SVG, 16)}</span
                          >
                          Regenerate
                        </button>
                        <span class="opacity-50"
                          >New link invalidates the old one</span
                        >
                      </div>
                    </div>
                  </div>
                </div>
              `
            : error
              ? html`<p class="text-sm text-error">${error}</p>`
              : html`
                  <button
                    type="button"
                    class="btn btn-primary gap-2"
                    @click="${handleGenerate}"
                  >
                    ${icon(CALENDAR_PLUS_SVG, 18)} Generate calendar link
                  </button>
                `}
          ${token && error
            ? html`<p class="text-sm text-error mt-3">${error}</p>`
            : ""}
        </div>
      `,
      container,
    );
  };

  const update = async () => {
    const store = await chrome.storage.local.get([TOKEN_KEY]);
    token = store[TOKEN_KEY] as string | undefined;
    error = "";
    draw();
  };

  const handleGenerate = async () => {
    const store = await chrome.storage.local.get([
      "CLOUD_TOKEN",
      "CLOUD_LOGIN",
    ]);
    const sessionToken = String(store.CLOUD_TOKEN || "");
    const cloudLogin = String(store.CLOUD_LOGIN || "");
    if (!sessionToken || !cloudLogin) {
      error = "You need to be logged in to cloud sync first.";
      draw();
      return;
    }

    const uuid = crypto.randomUUID();
    const hashed = await hashLogin(cloudLogin);

    try {
      const res = await workerFetch(
        `/api/v1/private/calendar/token?login=${encodeURIComponent(hashed)}`,
        { method: "POST", token: sessionToken, body: { token: uuid } },
      );
      if (!res.ok) throw new Error("Failed to register token");
      await chrome.storage.local.set({ [TOKEN_KEY]: uuid });
      await update();
    } catch {
      error = "Failed to generate calendar link. Try again.";
      draw();
    }
  };

  update();
}
