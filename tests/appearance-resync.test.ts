/**
 * @vitest-environment jsdom
 * @vitest-environment-options { "url": "https://profile-v3.intra.42.fr/" }
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

const STORAGE_SETTINGS = {
  PROFILE_IMAGE_URL: "https://example.com/avatar.png",
  PROFILE_BANNER_URL: "https://example.com/banner.png",
  PROFILE_BANNER_MODE: "fill",
  PROFILE_BACKGROUND_URL: "https://example.com/bg.png",
  PROFILE_BACKGROUND_MODE: "fill",
};

async function loadVisuals() {
  vi.resetModules();
  vi.doMock("../src/config.ts", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/config.ts")>();
    return {
      ...actual,
      getConfig: vi.fn(async (key: string) => {
        if (key === "CLOUD_LOGIN") return "me";
        if (key === "ACTIVE_SCRIPTS") return [];
        return "";
      }),
      getConfigMany: vi.fn(async () => ({ ...STORAGE_SETTINGS })),
    };
  });
  const visuals = await import("../src/features/profile/visuals.ts");
  const config = await import("../src/config.ts");
  return {
    visuals,
    getConfig: vi.mocked(config.getConfig),
    getConfigMany: vi.mocked(config.getConfigMany),
  };
}

function mountProfile() {
  document.body.innerHTML = `
    <div class="rounded-full w-52 h-52"></div>
    <div class="border-neutral-600 bg-ft-gray/50"></div>
    <div class="w-full xl:h-72 bg-center bg-cover bg-ft-black"></div>
    <div class="flex flex-col justify-center gap-4">
      <p class="text-sm">someone</p>
    </div>
  `;
}

beforeEach(() => {
  document.head.innerHTML = "";
  document.documentElement.className = "";
  document.body.innerHTML = "";
  vi.doUnmock("../src/config.ts");
});

describe("profile visuals resync", () => {
  it("re-applies cached visuals after Intra wipes/remounts the profile", async () => {
    mountProfile();
    const { visuals, getConfig, getConfigMany } = await loadVisuals();

    await visuals.updateVisuals();

    const avatar = document.querySelector<HTMLElement>(".rounded-full.w-52.h-52")!;
    expect(avatar.style.backgroundImage).toContain(STORAGE_SETTINGS.PROFILE_IMAGE_URL);
    expect(document.getElementById("ft-banner-style")?.textContent).toContain(
      STORAGE_SETTINGS.PROFILE_BANNER_URL,
    );
    expect(document.getElementById("ft-bg-style")?.textContent).toContain(
      STORAGE_SETTINGS.PROFILE_BACKGROUND_URL,
    );
    expect(document.getElementById("ft-profile-host-styles")).not.toBeNull();
    expect(getConfigMany).toHaveBeenCalledTimes(1);
    expect(getConfig).toHaveBeenCalledTimes(1);

    // Intra drops the injected head styles and replaces the avatar node.
    document.head.innerHTML = "";
    const freshAvatar = document.createElement("div");
    freshAvatar.className = "rounded-full w-52 h-52";
    avatar.replaceWith(freshAvatar);

    expect(visuals.resyncVisuals()).toBe(true);

    expect(freshAvatar.style.backgroundImage).toContain(
      STORAGE_SETTINGS.PROFILE_IMAGE_URL,
    );
    expect(document.getElementById("ft-banner-style")?.textContent).toContain(
      STORAGE_SETTINGS.PROFILE_BANNER_URL,
    );
    expect(document.getElementById("ft-bg-style")?.textContent).toContain(
      STORAGE_SETTINGS.PROFILE_BACKGROUND_URL,
    );
    expect(document.getElementById("ft-profile-host-styles")).not.toBeNull();
    // Resync uses the in-memory cache, not storage/network.
    expect(getConfigMany).toHaveBeenCalledTimes(1);
    expect(getConfig).toHaveBeenCalledTimes(1);
  });
});

async function loadTheme() {
  vi.resetModules();
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
  return import("../src/features/profile/theme/theme-manager.ts");
}

describe("theme resync", () => {
  it("restores the theme stylesheet, preset and root classes", async () => {
    await chrome.storage.local.clear();
    sessionStorage.clear();
    await chrome.storage.local.set({
      BETTER_INTRA_THEME: "dark",
      PROFILE_THEME_PRESET: "dracula",
    });

    const { initThemeManager, ensureThemeApplied } = await loadTheme();
    await initThemeManager();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.getElementById("better-intra-theme-stylesheet")).not.toBeNull();
    expect(document.getElementById("better-intra-theme-preset")).not.toBeNull();

    // Intra resets the root attributes and drops our head styles.
    document.documentElement.classList.remove("dark");
    document.documentElement.removeAttribute("data-theme");
    document.getElementById("better-intra-theme-stylesheet")?.remove();
    document.getElementById("better-intra-theme-preset")?.remove();

    await ensureThemeApplied();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.getElementById("better-intra-theme-stylesheet")).not.toBeNull();
    expect(document.getElementById("better-intra-theme-preset")).not.toBeNull();
  });
});
