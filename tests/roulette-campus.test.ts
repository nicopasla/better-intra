/**
 * @vitest-environment jsdom
 * @vitest-environment-options { "url": "https://profile-v3.intra.42.fr/" }
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../src/config.ts", () => ({
  getConfig: vi.fn(async (key: string) => {
    if (key === "CLUSTERS_CAMPUS") return "9";
    if (
      key === "PROFILE_SHOW_ROULETTE" ||
      key === "PROFILE_SHOW_ROULETTE_HISTORY"
    )
      return true;
    return "token";
  }),
}));
vi.mock("../src/features/account/account.ts", () => ({
  getCloudLogin: vi.fn(async () => "me"),
}));
vi.mock("../src/utils/crypto.ts", () => ({
  hashLogin: vi.fn(async () => "hashed"),
}));

import { initRouletteStats } from "../src/features/profile/roulette-stats.ts";

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("roulette campus gate", () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<div class="dash-main"><div><span class="uppercase">Agenda</span></div></div>';
  });

  it("does not mount the card outside the Belgium campus", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    await initRouletteStats();
    await settle();

    expect(document.getElementById("ft-roulette-card")).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
