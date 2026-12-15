import { describe, expect, it } from "vitest";
import { decorateFeedbackRatings } from "../src/features/project-page/decorators/feedback-ratings";

describe("feedback rating tones", () => {
  it("colors overall stars and criteria ratings by ratio", () => {
    document.body.innerHTML = `
      <div class="correction-comment-body">
        <span class="feedback-item" data-original-title="Evaluation Rated 3/5">
          <span class="iconf-star-9 text-success"></span>
        </span>
        <span class="feedback-item" data-original-title="Interested">
          <span class="text-success">3 / 4</span>
        </span>
        <span class="feedback-item" data-original-title="Nice">
          <span class="text-success">4 / 4</span>
        </span>
        <span class="feedback-item" data-original-title="Punctuality">
          <span class="text-success">1 / 4</span>
        </span>
        <span class="feedback-item" data-original-title="Rigorous">
          <span class="text-danger">2 / 4</span>
        </span>
      </div>`;
    decorateFeedbackRatings();
    const ratings = [
      ...document.querySelectorAll<HTMLElement>(".feedback-item"),
    ];
    expect(ratings.map((r) => r.className)).toEqual([
      "feedback-item is-mid",
      "feedback-item is-high",
      "feedback-item is-high",
      "feedback-item is-low",
      "feedback-item is-mid",
    ]);

    // Re-running keeps the same classes instead of stacking them.
    decorateFeedbackRatings();
    expect(ratings[1].className).toBe("feedback-item is-high");
  });
});
