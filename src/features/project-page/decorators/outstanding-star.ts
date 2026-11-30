/** Adds a star inside the badge of an "outstanding" rating. */

export function decorateOutstandingRatings(): void {
  for (const rating of document.querySelectorAll<HTMLElement>(
    ".scaleteam-list-item code.rating",
  )) {
    if (rating.dataset.ftStar === "1") continue;
    const text = (rating.textContent ?? "").trim().toLowerCase();
    if (!text.startsWith("outstanding")) continue;
    rating.dataset.ftStar = "1";
    const star = document.createElement("span");
    star.className = "ft-pp-star";
    star.setAttribute("aria-hidden", "true");
    star.textContent = "\u2b50";
    rating.prepend(star);
  }
}

