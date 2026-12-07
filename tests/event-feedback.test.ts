import { describe, expect, it } from "vitest";
import { initEventFeedback } from "../src/features/events/event-feedback";

function buildForm(): void {
  document.body.innerHTML = `
    <div class="row">
      <div class="col-sm-2 text-center"></div>
      <div class="col">
        <form id="feedback_form">
          <div class="form-group"><div class="help-block">A</div>
            <input class="star-range" type="range" min="0" max="4" value="0">
          </div>
          <div class="form-group"><div class="help-block">B</div>
            <input class="star-range" type="range" min="0" max="4" value="0">
          </div>
          <textarea id="feedback_comment"></textarea>
          <button type="submit" class="btn-info">Submit</button>
        </form>
      </div>
    </div>`;
  initEventFeedback();
}

const inputs = (): HTMLInputElement[] => [
  ...document.querySelectorAll<HTMLInputElement>("input.star-range"),
];
const stars = (group: number): HTMLButtonElement[] => [
  ...document.querySelectorAll<HTMLButtonElement>(
    `.form-group:nth-of-type(${group + 1}) .ft-star-cell button`,
  ),
];
const badge = (): HTMLElement =>
  document.querySelector<HTMLElement>(".ft-total-badge")!;
const submit = (): HTMLButtonElement =>
  document.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const error = (): HTMLElement =>
  document.querySelector<HTMLElement>(".ft-field-error")!;

describe("event feedback total", () => {
  it("averages answered criteria only and follows removals", () => {
    buildForm();
    const [first, second] = inputs();
    expect(badge().hidden).toBe(true);

    stars(0)[4].click(); // 4
    expect(badge().className).toContain("is-high");

    const comment =
      document.querySelector<HTMLTextAreaElement>("#feedback_comment")!;
    comment.value = "nice event";
    comment.dispatchEvent(new Event("input", { bubbles: true }));

    stars(1)[0].click(); // explicit 0
    expect(first.value).toBe("4");
    expect(second.dataset.ftZero).toBe("1");
    expect(badge().textContent).toBe("2.0 / 4");
    expect(badge().className).toContain("is-mid");
    expect(submit().disabled).toBe(false);

    stars(0)[4].click(); // remove the 4
    expect(first.value).toBe("0");
    expect(first.dataset.ftZero).toBeUndefined();
    expect(badge().textContent).toBe("0.0 / 4");
    expect(badge().className).toContain("is-low");

    stars(1)[0].click(); // remove the explicit 0
    expect(second.dataset.ftZero).toBeUndefined();
    expect(badge().hidden).toBe(true);
    expect(submit().disabled).toBe(true);
    expect(error().textContent).toContain("2 more criteria");
  });

  it("keeps the 0 star as a submittable answer", () => {
    buildForm();
    const comment =
      document.querySelector<HTMLTextAreaElement>("#feedback_comment")!;
    comment.value = "fine";
    comment.dispatchEvent(new Event("input", { bubbles: true }));

    stars(0)[0].click();
    stars(1)[0].click();
    expect(inputs()[0].dataset.ftZero).toBe("1");
    expect(badge().textContent).toBe("0.0 / 4");
    expect(submit().disabled).toBe(false);
    expect(error().hidden).toBe(true);
  });
});
