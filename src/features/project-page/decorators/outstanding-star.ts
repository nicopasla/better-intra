/** Adds a star inside the badge of an "outstanding" rating. */
import { render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import STAR_SVG from "../../../assets/svg/star.svg?raw";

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
    render(
      unsafeHTML(
        STAR_SVG.replace(
          "<svg",
          '<svg fill="#fbbf24" style="fill:#fbbf24 !important;stroke:#fbbf24"',
        ),
      ),
      star,
    );
    rating.prepend(star);
  }
}

