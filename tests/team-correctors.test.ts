/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { decorateTeamCorrectors } from "../src/features/project-page/decorators/team-correctors";

const avatar = (login: string) =>
  `<div class="bg-image-item" data-tooltip-login="${login}" style="background-image:url('https://example.com/${login}.png')"></div>`;

const team = (corrected: string) => `
  <div class="team-item">
    <div class="team-header">
      <div><span class="team-name">Team</span><span class="team-mark"></span></div>
    </div>
    <div class="team-content">${corrected}</div>
  </div>`;

describe("team corrector strip", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.stubGlobal(
      "requestAnimationFrame",
      (callback: FrameRequestCallback): number => {
        callback(0);
        return 0;
      },
    );
  });

  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("shows a robot for a cancelled moulinette without an avatar", () => {
    document.body.innerHTML = team(`
      <div class="corrected-item">
        <div class="corrected-header">
          <span>moulinette</span><span class="pull-right">Cancelled</span>
        </div>
      </div>`);

    decorateTeamCorrectors();

    const chips = document.querySelectorAll(".ft-pp-corrector");
    expect(chips.length).toBe(1);
    const img = chips[0].querySelector<HTMLImageElement>(".ft-pp-corrector-pic");
    expect(img?.getAttribute("src")).toContain("data:image/svg+xml");
    expect(chips[0].querySelector(".ft-pp-corrector-note")?.textContent).toBe(
      "Cancelled",
    );
  });

  it("shows one robot per moulinette evaluation", () => {
    document.body.innerHTML = team(`
      <div class="corrected-item">
        <div class="corrected-header">
          <span>moulinette</span><span class="pull-right">0</span>
        </div>
        ${avatar("moulinette")}
      </div>
      <div class="corrected-item">
        <div class="corrected-header">
          <span>moulinette</span><span class="pull-right">0</span>
        </div>
      </div>`);

    decorateTeamCorrectors();

    expect(document.querySelectorAll(".ft-pp-corrector").length).toBe(2);
  });

  it("keeps a normal corrector avatar", () => {
    document.body.innerHTML = team(`
      <div class="corrected-item">
        <div class="corrected-header">
          <span>peer</span><span class="pull-right">100</span>
        </div>
        ${avatar("peer")}
      </div>`);

    decorateTeamCorrectors();

    const img = document.querySelector<HTMLImageElement>(".ft-pp-corrector-pic");
    expect(img?.getAttribute("src")).toBe("https://example.com/peer.png");
  });
});
