/** Color evaluation ratings (overall stars and criteria) by their score. */

import { scoreTone } from "../../../utils/score-tone";

function readRatio(rating: HTMLElement): number | null {
  const label =
    rating.getAttribute("data-original-title") ??
    rating.getAttribute("title") ??
    "";
  const inLabel = label.match(/([\d.]+)\s*\/\s*([\d.]+)/);
  if (inLabel) return Number(inLabel[1]) / (Number(inLabel[2]) || 1);

  const inValue = rating
    .querySelector(".text-success, .text-danger")
    ?.textContent?.match(/([\d.]+)\s*\/\s*([\d.]+)/);
  if (inValue) return Number(inValue[1]) / (Number(inValue[2]) || 1);

  const stars = rating.querySelectorAll(".iconf-star-9").length;
  return stars > 0 ? stars / 5 : null;
}

export function decorateFeedbackRatings(): void {
  for (const rating of document.querySelectorAll<HTMLElement>(
    ".correction-comment-body .feedback-item",
  )) {
    const ratio = readRatio(rating);
    if (ratio === null) continue;
    const tone = scoreTone(ratio);
    rating.classList.toggle("is-low", tone === "low");
    rating.classList.toggle("is-mid", tone === "mid");
    rating.classList.toggle("is-high", tone === "high");
  }
}
