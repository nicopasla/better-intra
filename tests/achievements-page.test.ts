/**
 * @vitest-environment jsdom
 * @vitest-environment-options { "url": "https://profile.intra.42.fr/users/alice/achievements" }
 */
import { beforeEach, describe, expect, it } from "vitest";
import { initAchievementsPageStyles } from "../src/features/profile-v2/achievements-page";

describe("achievements page restyle", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
  });

  it("injects its stylesheet once on the achievements page only", () => {
    expect(initAchievementsPageStyles()).toBe(true);
    expect(document.querySelectorAll("#ft-v2-achievements-styles")).toHaveLength(
      1,
    );
    expect(
      document.getElementById("ft-v2-achievements-styles")?.textContent,
    ).toContain("#achievement-list");

    expect(initAchievementsPageStyles()).toBe(true);
    expect(document.querySelectorAll("#ft-v2-achievements-styles")).toHaveLength(
      1,
    );

    window.history.replaceState({}, "", "/users/alice/42");
    expect(initAchievementsPageStyles()).toBe(false);
  });

  it("puts a trophy icon where an achievement has no usable svg", () => {
    window.history.replaceState({}, "", "/users/alice/achievements");
    document.body.innerHTML = `
      <div class="achievements-container">
        <div id="achievement-list">
          <div class="achievement-item">
            <div class="achievement-item--image"></div>
          </div>
          <div class="achievement-item">
            <div class="achievement-item--image"><img></div>
          </div>
          <div class="achievement-item">
            <div class="achievement-item--image"><img src=""></div>
          </div>
        </div>
      </div>`;
    initAchievementsPageStyles();
    expect(document.querySelectorAll(".ft-ach-trophy svg")).toHaveLength(3);
    expect(document.querySelectorAll(".achievement-item--image img")).toHaveLength(
      0,
    );

    initAchievementsPageStyles();
    expect(document.querySelectorAll(".ft-ach-trophy svg")).toHaveLength(3);
  });
});
