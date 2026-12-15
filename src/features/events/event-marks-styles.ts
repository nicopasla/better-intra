/**
 * Profile → events marks (profile.intra.42.fr/events/marks) and a single
 * event's page: Intra reuses unstyled generic lists, so give them the card
 * language of the projects/feedback pages.
 */

import { scoreTone } from "../../utils/score-tone";

const STYLE_ID = "ft-event-marks-styles";

const CSS = `
/* Event's marks heading. */
h2 {
  margin: 0 0 16px;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: CanvasText;
}

/* Card list instead of a raw table. */
.table-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.table-list .table-item,
.topic-item {
  padding: 8px 12px !important;
  margin: 0 !important;
  align-items: center;
  gap: 8px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
.table-list .table-item:hover,
.topic-item:hover {
  background: color-mix(in srgb, Canvas 90%, CanvasText 10%);
}

/* Marks list rows: title left, mark row right, note inline right. */
.topic-item:has(> header) {
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 12px;
  row-gap: 4px;
  min-height: 3.4rem;
}
.topic-item header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  margin: 0 !important;
  line-height: 1.35;
}
.topic-item header b {
  font-size: 0.95rem;
  font-weight: 600;
}
.topic-item .event-button {
  color: inherit;
  text-decoration: none;
}
.topic-item .event-button:hover {
  text-decoration: underline;
}
.topic-item .ft-topic-note {
  margin: 0 0 0 auto !important;
  font-size: 0.85rem;
  font-weight: 400;
  line-height: 1.4;
  opacity: 0.65;
  white-space: nowrap;
}
.topic-item:has(> header) > div.d-flex {
  grid-column: 2;
  grid-row: 1;
  flex: 0 0 auto;
  gap: 8px;
  align-items: center;
  opacity: 1;
}
.topic-item a.btn.btn-info {
  flex: none;
  padding: 3px 12px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 8px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.75rem !important;
  font-weight: 600;
  line-height: 1.4;
  text-decoration: none;
}
.topic-item a.btn.btn-info:hover {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 24%,
    transparent
  ) !important;
}
.topic-item .iconf-star-9 {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.82rem;
}
.topic-item .is-low .iconf-star-9 {
  color: var(--fail-color, #d8636f) !important;
}
.topic-item .is-mid .iconf-star-9 {
  color: #e0a800 !important;
}
.topic-item .is-high .iconf-star-9 {
  color: var(--success-color, #5cb85c) !important;
}
.topic-item .icon-bubble-comment-1 {
  opacity: 0.6;
}
.topic-item .text-success {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
}
.topic-item .text-success.is-low,
.topic-item .text-danger.is-low {
  color: var(--fail-color, #d8636f) !important;
}
.topic-item .text-success.is-mid,
.topic-item .text-danger.is-mid {
  color: #e0a800 !important;
}
.topic-item .text-success.is-high,
.topic-item .text-danger.is-high {
  color: var(--success-color, #5cb85c) !important;
}

/* Single event page (#scales-list-container): header + feedback cards. */
#scales-list-container .table-list--header {
  display: none;
}
.table-list--list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
/* Intra puts a <br> between the total badge and the cards: no blank line. */
.table-list--list > br {
  display: none !important;
}
.table-list--list .h2 {
  margin: 0 0 8px;
  font-size: 1.45rem;
  font-weight: 700;
  line-height: 1.25;
}
/* Event total: a badge like the feedback form's total, no star row. */
.table-list--list .h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  width: fit-content;
  margin: 0 auto 4px;
  padding: 8px 18px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: color-mix(in srgb, CanvasText 8%, Canvas);
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
}
.table-list--list .h3 .iconf-star-9 {
  display: none !important;
}
.table-list--list .h3.is-low {
  border-color: color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 14%, Canvas);
}
.table-list--list .h3.is-low .text-success {
  color: var(--fail-color, #d8636f) !important;
}
.table-list--list .h3.is-mid {
  border-color: color-mix(in srgb, #e0a800 45%, transparent);
  background: color-mix(in srgb, #e0a800 14%, Canvas);
}
.table-list--list .h3.is-mid .text-success {
  color: #e0a800 !important;
}
.table-list--list .h3.is-high {
  border-color: color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 14%, Canvas);
}
.table-list--list .h3 .text-success {
  color: var(--success-color, #5cb85c) !important;
  font-weight: 700;
}
.table-list--list .h3 .iconf-star-9 {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.95rem;
}
/* Feedback rows are column cards, like a correction card. */
.topic-item:not(:has(> header)) {
  display: flex !important;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px !important;
}
/* Author block: big avatar + name + role badge, like an evaluation card. */
.topic-item:not(:has(> header)) > div.d-flex:first-child {
  display: flex !important;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.topic-item:not(:has(> header)) > div.d-flex:first-child .top-author-name {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.topic-item:not(:has(> header)) > div.d-flex:first-child .top-author-name b {
  font-size: 0.95rem;
  font-weight: 700;
}
/* Ratings row: left aligned chips, not centred. */
.topic-item:not(:has(> header)) > div.d-flex:last-of-type {
  justify-content: flex-start !important;
  gap: 10px;
  margin-top: 0 !important;
}
.topic-item .reply-author .bg-image-item,
.topic-item .bg-image-item.square-s {
  width: 2.75rem !important;
  height: 2.75rem !important;
  border-radius: 10px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
.topic-item .reply-author {
  display: inline-flex;
  flex: none;
}
.topic-item .top-author-name a {
  color: inherit;
  text-decoration: none;
}
.topic-item .top-author-name a:hover {
  text-decoration: underline;
}
.topic-item .top-author-name b {
  font-size: 0.9rem;
  font-weight: 600;
}
.topic-item .user-badge {
  border-radius: 10px !important;
  padding: 2px 9px !important;
  font-size: 0.72rem !important;
  font-weight: 600;
  line-height: 1.5;
  color: #fff !important;
}
/* Same comment block as the evaluation cards (correction-comment-item). */
.topic-item .feedback-item.feedback-comment-body,
.topic-item .correction-comment-item {
  margin: 8px 0 0 !important;
  padding: 10px 12px !important;
  border: 1px solid color-mix(in srgb, CanvasText 10%, transparent) !important;
  border-radius: 14px !important;
  background: color-mix(in srgb, CanvasText 6%, transparent);
  font-size: 0.85rem;
  line-height: 1.5 !important;
  text-align: justify;
  white-space: pre-line;
  overflow-wrap: normal;
  word-break: normal;
  hyphens: none;
  opacity: 0.9;
}


/* Event feedback rows: exact evaluation-card layout (ft-pp-eval). */
.topic-item.ft-pp-eval {
  display: block !important;
  padding: 14px !important;
}
.topic-item.ft-pp-eval:hover {
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
/* Fixed identity column so every comment starts at the same x. */
.ft-pp-eval-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  flex: 0 0 9rem;
  width: 9rem;
  min-width: 0;
}
/* No role badge: centre the login against the avatar instead of top-aligning. */
.ft-pp-eval-head:not(:has(.user-badge)) {
  align-self: center;
  height: 3rem;
  justify-content: center;
}
.ft-pp-eval-head .reply-author {
  flex: none;
  display: inline-flex;
}
.ft-pp-eval-head .bg-image-item {
  width: 3rem !important;
  height: 3rem !important;
  border-radius: 10px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
.ft-pp-eval-head .top-author-name {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  margin: 0 !important;
}
.ft-pp-eval-head .top-author-name a {
  color: inherit;
  text-decoration: none;
}
.ft-pp-eval-head .top-author-name b {
  margin: 0 !important;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.ft-pp-eval-head .user-badge,
.ft-pp-eval-head .d-flex.flex-row {
  margin: 0 !important;
  align-self: flex-start;
}
.ft-pp-eval-ratings {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex: 0 0 auto;
  max-width: 45%;
  margin: 0 0 0 4px;
}
/* Each rating (stars, Accuracy, Interesting…) as a small card/chip. */
/* Per-feedback total: badge instead of the star row. */
.ft-pp-eval-ratings .ft-pp-eval-score {
  border: 1px solid transparent;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.ft-pp-eval-ratings .feedback-item.is-low {
  border: 1px solid
    color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 12%, transparent);
  color: var(--fail-color, #d8636f);
}
.ft-pp-eval-ratings .feedback-item.is-mid {
  border: 1px solid color-mix(in srgb, #e0a800 45%, transparent);
  background: color-mix(in srgb, #e0a800 12%, transparent);
  color: #e0a800;
}
.ft-pp-eval-ratings .feedback-item.is-high {
  border: 1px solid
    color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 12%, transparent);
  color: var(--success-color, #5cb85c);
}
.ft-pp-eval-ratings .feedback-item.is-low .text-success,
.ft-pp-eval-ratings .feedback-item.is-mid .text-success,
.ft-pp-eval-ratings .feedback-item.is-high .text-success,
.ft-pp-eval-ratings .feedback-item.is-low .text-danger,
.ft-pp-eval-ratings .feedback-item.is-mid .text-danger,
.ft-pp-eval-ratings .feedback-item.is-high .text-danger {
  color: inherit !important;
}

/* The chips live inside Intra's own flex wrapper: space them there. */
.ft-pp-eval-ratings > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin: 0 !important;
}
.ft-pp-eval-ratings .feedback-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 !important;
  padding: 6px 13px;
  border: 0;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.ft-pp-eval-ratings .iconf-star-9 {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.85rem;
}
.ft-pp-eval-ratings .text-success {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.82rem;
  font-weight: 700;
}
.ft-pp-eval-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}
.ft-pp-eval-row > .reply-author {
  flex: none;
  display: inline-flex;
  align-self: center;
}
.ft-pp-eval-row > .reply-author .bg-image-item {
  width: 3rem !important;
  height: 3rem !important;
  border-radius: 10px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
.ft-pp-eval-row .correction-comment-item,
.ft-pp-eval-row .feedback-comment-body {
  flex: 1 1 14rem;
  min-width: 0;
  align-self: center;
  margin: 0 !important;
}
/* Beat the standalone comment card rule (top margin pushed the text down). */
.topic-item.ft-pp-eval .ft-pp-eval-row > .correction-comment-item,
.topic-item.ft-pp-eval .ft-pp-eval-row > .feedback-comment-body {
  margin: 0 !important;
}
/* Ratings sit centred against the feedback block. */
.topic-item.ft-pp-eval .ft-pp-eval-row > .ft-pp-eval-ratings {
  align-self: center;
}
@media (max-width: 640px) {
  .ft-pp-eval-row {
    align-items: center;
  }
  .ft-pp-eval-head {
    width: auto;
    flex: 1 1 auto;
  }
  .ft-pp-eval-ratings {
    flex: 1 1 100%;
    max-width: none;
    justify-content: flex-start;
    margin: 6px 0 0;
  }
  .ft-pp-eval-ratings > div {
    justify-content: flex-start;
  }
}

/* Pagination: same centred chips as the projects pages. */
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin: 14px 0;
}
.pagination > li {
  display: inline-flex;
  flex: 0 0 auto;
  min-width: 2rem;
  margin: 0;
}
.pagination > li > a,
.pagination > li > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  margin: 0 !important;
  padding: 0 10px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 10px !important;
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
}
.pagination > li > a:hover,
.pagination > li > span:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.pagination > li.active > a,
.pagination > li.active > span {
  border-color: transparent;
  background: var(--theme-color, #00babc);
  color: #fff;
}
.pagination > li.disabled > a,
.pagination > li.disabled > span {
  opacity: 0.4;
  pointer-events: none;
}

@media (max-width: 640px) {
  .table-list .table-item,
  .topic-item {
    padding: 10px 12px !important;
  }
  .table-list .table-item .header > .pull-right {
    margin-left: 0;
  }
  .topic-item:has(> header) {
    grid-template-columns: minmax(0, 1fr);
  }
  .topic-item:has(> header) > div.d-flex {
    grid-column: 1;
    grid-row: 2;
  }
}
`;

const isMarksPage = (): boolean => {
  const path = location.pathname.replace(/\/+$/, "");
  if (
    path === "/events/marks" ||
    /^\/events\/\d+(\/feedbacks(\/new)?)?$/.test(path)
  ) {
    return true;
  }
  if (document.getElementById("scales-list-container")) return true;
  return (
    document.querySelector("h2")?.textContent?.trim().toLowerCase() ===
    "event's marks"
  );
};

/** Move a comment inside its feedback row so it reads as one card. */
function attachComments(): void {
  for (const comment of document.querySelectorAll<HTMLElement>(
    ".feedback-item.feedback-comment-body, .correction-comment-item",
  )) {
    const item = comment.previousElementSibling;
    if (!(item instanceof HTMLElement)) continue;
    if (!item.classList.contains("topic-item")) continue;
    comment.classList.add("correction-comment-item");
    if (comment.parentElement === item) continue;
    item.appendChild(comment);
  }
}

/** Wrap the bare "No feedback yet." text so it can sit on the header row. */
function wrapNotes(): void {
  for (const item of document.querySelectorAll<HTMLElement>(".topic-item")) {
    const header = item.querySelector("header");
    for (const node of [...item.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const text = node.textContent?.trim();
      if (!text) continue;
      const note = document.createElement("span");
      note.className = "ft-topic-note";
      note.textContent = text;
      if (header) {
        header.appendChild(note);
        node.remove();
      } else {
        node.replaceWith(note);
      }
    }
  }
}


/** Rebuild a feedback row as an evaluation card (header + avatar and comment). */
function redesignRows(): void {
  for (const item of document.querySelectorAll<HTMLElement>(
    ".topic-item:not(:has(> header))",
  )) {
    if (item.dataset.ftEval) continue;
    const comment = item.querySelector<HTMLElement>(".feedback-comment-body");
    if (comment) {
      // pre-line keeps the markup's leading/trailing newlines as blank lines.
      const text = comment.textContent?.trim();
      if (text) comment.textContent = text;
      // The markup carries inline `margin: 10px 0; line-height: 1.7em` that
      // would push the text down inside the row.
      comment.style.setProperty("margin", "0", "important");
      comment.style.setProperty("line-height", "1.5", "important");
      comment.style.setProperty("border-top", "none", "important");
    }
    const avatar = item.querySelector<HTMLElement>(".reply-author");
    if (!comment || !avatar) continue;

    const names = item.querySelectorAll<HTMLElement>(".top-author-name");
    const name = names[1] ?? names[0];
    const badge = item.querySelector<HTMLElement>(".user-badge");
    // Author block first, ratings block last; a 0-star feedback has no star
    // icon at all, so don't key the lookup on `.iconf-star-9`.
    const ratingBlocks = [...item.querySelectorAll<HTMLElement>(
      ":scope > div.d-flex",
    )];
    const lastBlock = ratingBlocks.at(-1);
    // Don't mistake the author block for the ratings when there are none.
    const ratings =
      lastBlock &&
      (ratingBlocks.length > 1 ||
        lastBlock.querySelector(
          "span[data-original-title], .text-success, .iconf-star-9",
        ))
        ? lastBlock
        : null;

    const identity = document.createElement("div");
    identity.className = "ft-pp-eval-head";
    if (name) identity.appendChild(name);
    if (badge) identity.appendChild(badge);

    const row = document.createElement("div");
    row.className = "ft-pp-eval-row";
    row.append(avatar);
    row.append(identity);
    row.append(comment);

    if (ratings) {
      let sawStars = false;

      const makeScore = (valueText: string, maxText: string): HTMLElement => {
        const value = Number(valueText);
        const max = Number(maxText) || 5;
        const score = document.createElement("span");
        score.className = `feedback-item ft-pp-eval-score is-${scoreTone(
          value / max,
        )}`;
        score.textContent = `${valueText} / ${maxText}`;
        score.setAttribute(
          "data-original-title",
          `Evaluation Rated ${valueText}/${maxText}`,
        );
        return score;
      };

      for (const rating of [...ratings.querySelectorAll<HTMLElement>(
        ":scope > span",
      )]) {
        const label =
          rating.getAttribute("data-original-title") ??
          rating.getAttribute("title") ??
          "";
        const total = label.match(/([\d.]+)\s*\/\s*([\d.]+)/);
        const stars = rating.querySelectorAll(".iconf-star-9").length;

        if (/rated/i.test(label)) {
          sawStars = true;
          const [valueText, maxText] = total
            ? [total[1], total[2]]
            : [String(stars), "5"];
          rating.replaceWith(makeScore(valueText, maxText));
        } else if (stars > 0 && !total) {
          sawStars = true;
          rating.replaceWith(makeScore(String(stars), "5"));
        } else {
          rating.classList.add("feedback-item");
          const valueMatch = rating
            .querySelector(".text-success, .text-danger")
            ?.textContent?.match(/([\d.]+)\s*\/\s*([\d.]+)/);
          if (valueMatch) {
            const ratio =
              Number(valueMatch[1]) / (Number(valueMatch[2]) || 5);
            rating.classList.add(`is-${scoreTone(ratio)}`);
          }
        }
      }

      // Intra omits the star span entirely for a 0-star feedback.
      if (!sawStars) ratings.prepend(makeScore("0", "5"));
      const ratingRow = document.createElement("div");
      ratingRow.className = "ft-pp-eval-ratings";
      ratingRow.appendChild(ratings);
      row.appendChild(ratingRow);
    }

    item.classList.add("ft-pp-eval");
    item.replaceChildren(row);
    item.dataset.ftEval = "1";
  }
}

/** Color an element's tone classes from a "X / Y" score. */
function applyTone(element: HTMLElement, ratio: number): void {
  const tone = scoreTone(ratio);
  element.classList.toggle("is-low", tone === "low");
  element.classList.toggle("is-mid", tone === "mid");
  element.classList.toggle("is-high", tone === "high");
}

/** Color the event marks list rows' stars and score by their rating. */
function styleMarksListRatings(): void {
  for (const item of document.querySelectorAll<HTMLElement>(
    ".topic-item:has(> header)",
  )) {
    const rating = [...item.querySelectorAll<HTMLElement>("span")].find(
      (span) => {
        const label =
          span.getAttribute("data-original-title") ??
          span.getAttribute("title") ??
          "";
        return /([\d.]+)\s*\/\s*([\d.]+)/.test(label);
      },
    );
    if (!rating) continue;
    const label =
      rating.getAttribute("data-original-title") ??
      rating.getAttribute("title") ??
      "";
    const match = label.match(/([\d.]+)\s*\/\s*([\d.]+)/);
    if (!match) continue;
    const ratio = Number(match[1]) / (Number(match[2]) || 5);
    applyTone(rating, ratio);

    const score = [...item.querySelectorAll<HTMLElement>(
      ".text-success, .text-danger",
    )].find((el) =>
      /([\d.]+)\s*\/\s*([\d.]+)/.test(el.textContent ?? ""),
    );
    if (score) applyTone(score, ratio);
  }
}

/** Turn the event's star header into a total badge. */
function styleTotals(): void {
  for (const header of document.querySelectorAll<HTMLElement>(
    ".table-list--list > .text-center.h3",
  )) {
    if (header.dataset.ftTotal) continue;
    header.dataset.ftTotal = "1";
    const value = header.querySelector(".text-success")?.textContent ?? "";
    const match = value.match(/([\d.]+)\s*\/\s*([\d.]+)/);
    if (!match) continue;
    applyTone(header, Number(match[1]) / (Number(match[2]) || 1));
  }
}

export function initEventMarksStyles(): boolean {
  if (!isMarksPage()) return false;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head ?? document.documentElement).appendChild(style);
  }
  wrapNotes();
  attachComments();
  redesignRows();
  styleMarksListRatings();
  styleTotals();
  console.info(
    "[ft-marks] styled",
    location.pathname,
    document.querySelectorAll(".topic-item").length,
    "rows",
  );
  return true;
}
