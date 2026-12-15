/**
 * Event feedback form (events.intra.42.fr/events/:id): card layout and star
 * ratings built on Intra's own icon font, while the native range inputs keep
 * receiving the submitted values (0–4).
 */

import { scoreTone } from "../../utils/score-tone";

const STYLE_ID = "ft-event-feedback-styles";
const STARS_CLASS = "ft-stars";
const STAR_CLASS = "ft-star";

const CSS = `
/* Event feedback: one readable card. */
#feedback_form {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
#feedback_form .form-group {
  margin: 0;
}
#feedback_form .form-group > [class*="col-"],
#feedback_form > [class*="col-"] {
  float: none;
  width: 100%;
  padding: 0;
}
#feedback_form .help-block {
  margin: 0 0 10px;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.55;
  color: CanvasText;
  opacity: 1;
}
#feedback_form textarea.form-control {
  width: 100%;
  min-height: 6.5rem;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, CanvasText 18%, transparent);
  border-radius: 10px;
  background: Canvas;
  color: CanvasText;
  font: inherit;
  font-size: 0.9rem;
  line-height: 1.55;
  resize: vertical;
}
/* Rails/simple_form validation errors ("can't be blank"). */
#feedback_form [aria-invalid="true"],
#feedback_form .form-group.has-error textarea.form-control {
  border-color: var(--fail-color, #d8636f) !important;
}
#feedback_form [aria-invalid="true"] ~ .help-block,
#feedback_form .form-group.has-error .help-block {
  margin-top: 6px;
  color: var(--fail-color, #d8636f);
  font-weight: 600;
  opacity: 1;
}
#feedback_form textarea.form-control:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--theme-color, #00babc) 60%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme-color, #00babc) 18%, transparent);
}
#feedback_form .btn-info {
  display: block;
  width: auto;
  min-width: 11rem;
  min-height: 2.75rem;
  margin: 4px auto 0;
  padding: 0.6rem 1.6rem;
  border: 0;
  border-radius: 10px;
  background: var(--theme-color, #00babc);
  color: #fff;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.02em;
  cursor: pointer;
}
#feedback_form .btn-info:hover {
  filter: brightness(1.08);
}
#feedback_form .ft-star-value {
  align-self: center;
  margin-left: 8px;
  color: CanvasText;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
}
/* Total score, under the avatar and login. */
.ft-total-badge {
  display: inline-flex;
  margin-top: 8px;
  align-items: baseline;
  gap: 3px;
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: color-mix(in srgb, CanvasText 8%, Canvas);
  color: CanvasText;
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
}
.ft-total-badge small {
  font-size: 0.72rem;
  font-weight: 700;
  opacity: 0.65;
}
/* Author display beats the UA [hidden] rule, so hide it explicitly. */
.ft-total-badge[hidden] {
  display: none !important;
}
.ft-total-badge.is-low {
  border-color: color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 14%, Canvas);
  color: var(--fail-color, #d8636f);
}
.ft-total-badge.is-mid {
  border-color: color-mix(in srgb, #e0a800 45%, transparent);
  background: color-mix(in srgb, #e0a800 14%, Canvas);
  color: #e0a800;
}
.ft-total-badge.is-high {
  border-color: color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 14%, Canvas);
  color: var(--success-color, #5cb85c);
}
#feedback_form .ft-field-error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 6px 0 2px;
  padding: 4px 10px;
  border: 1px solid
    color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  border-radius: 8px;
  background: color-mix(
    in srgb,
    var(--fail-color, #d8636f) 12%,
    transparent
  );
  color: var(--fail-color, #d8636f);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.4;
}
#feedback_form .ft-field-error[hidden] {
  display: none !important;
}
#feedback_form .ft-field-error::before {
  content: "!";
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: color-mix(
    in srgb,
    var(--fail-color, #d8636f) 22%,
    transparent
  );
  font-size: 0.7rem;
  font-weight: 700;
}
#feedback_form .btn-info:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  filter: none;
}
/* Avatar column: a small identity card instead of a floating picture. */
.row:has(> .col-sm-2 > .bg-image-item.square-l) {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}
.row:has(> .col-sm-2 > .bg-image-item.square-l) > .col-sm-2,
.row:has(> .col-sm-2 > .bg-image-item.square-l) > .col-sm-10 {
  float: none !important;
  width: auto;
}
.row:has(> .col-sm-2 > .bg-image-item.square-l) > .col-sm-10 {
  float: none !important;
  flex: 1 1 auto;
  min-width: 0;
}
.col-sm-2.text-center:has(> .bg-image-item.square-l) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  width: 9.5rem;
  padding: 14px 10px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
.main-title.primary.text-center {
  margin: 0 0 20px;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: CanvasText;
  text-align: center;
}
.bg-image-item.square-l {
  width: 5rem !important;
  height: 5rem !important;
  border-radius: 12px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
.col-sm-2.text-center > b {
  display: block;
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
  overflow-wrap: anywhere;
}

/* Star ratings. */
#feedback_form .star-range {
  display: none !important;
}
.${STARS_CLASS} {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-end;
  gap: 6px;
  margin: 2px 0 2px;
}
.ft-star-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.ft-star-num {
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1;
  opacity: 0.55;
  font-variant-numeric: tabular-nums;
}
.${STAR_CLASS} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  /* Empty stars read as "bad" by default; the score recolours them. */
  color: color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  font-size: 2rem;
  line-height: 1;
  cursor: pointer;
}
.${STAR_CLASS}.is-filled {
  color: var(--theme-color, #00babc) !important;
}
/* The "0" star is never filled: mark it when 0 is the selected value. */
.${STARS_CLASS} .${STAR_CLASS}.is-selected:not(.is-filled) {
  color: var(--fail-color, #d8636f) !important;
  transform: scale(1.12);
}
.${STAR_CLASS} .iconf-star-9 {
  color: inherit !important;
}
.${STARS_CLASS}.tone-low .${STAR_CLASS} {
  color: color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent) !important;
}
.${STARS_CLASS}.tone-mid .${STAR_CLASS} {
  color: color-mix(in srgb, #e0a800 45%, transparent) !important;
}
.${STARS_CLASS}.tone-high .${STAR_CLASS} {
  color: color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent) !important;
}
.${STARS_CLASS}.tone-low .${STAR_CLASS}.is-filled {
  color: var(--fail-color, #d8636f) !important;
}
.${STARS_CLASS}.tone-mid .${STAR_CLASS}.is-filled {
  color: #e0a800 !important;
}
.${STARS_CLASS}.tone-high .${STAR_CLASS}.is-filled {
  color: var(--success-color, #5cb85c) !important;
}
.${STAR_CLASS}:hover {
  transform: scale(1.08);
}
.${STAR_CLASS}:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--theme-color, #00babc) 60%, transparent);
  outline-offset: 1px;
}

@media (max-width: 767px) {
  #feedback_form {
    padding: 14px;
  }
  .row:has(> .col-sm-2 > .bg-image-item.square-l) {
    flex-direction: column;
    align-items: stretch;
  }
  .col-sm-2.text-center:has(> .bg-image-item.square-l) {
    width: 100%;
  }
  .main-title.primary.text-center {
    font-size: 1.25rem;
  }
  .bg-image-item.square-l {
    width: 3.5rem !important;
    height: 3.5rem !important;
  }
}
`;

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(style);
}

function buildStars(input: HTMLInputElement): HTMLElement {
  const min = Number(input.min || 0);
  const max = Number(input.max || 4);
  // Five stars for the 0..4 range: first star = 0, last = 4.
  const count = Math.max(1, max - min + 1);
  const group = document.createElement("div");
  group.className = STARS_CLASS;
  group.setAttribute("role", "group");
  group.setAttribute(
    "aria-label",
    input.closest(".form-group")?.querySelector(".help-block")?.textContent?.trim() ||
      "Rating",
  );

  const buttons: HTMLButtonElement[] = [];
  const value = (): number => {
    const parsed = Number(input.value);
    return Number.isFinite(parsed) ? Math.round(parsed) : min;
  };

  const paint = (current: number): void => {
    group.classList.remove("tone-low", "tone-mid", "tone-high");
    // 0–1 is bad, 2 average, 3–4 good. The empty stars (including the "0"
    // one) follow the same tone so the whole row shares one colour.
    group.classList.add(
      current <= 1 ? "tone-low" : current <= 2 ? "tone-mid" : "tone-high",
    );
    for (const [index, button] of buttons.entries()) {
      const starValue = min + index;
      // The first star is "0" and never fills; stars 1..value light up
      // (so pressing "4" lights the stars labelled 1, 2, 3 and 4).
      button.classList.toggle(
        "is-filled",
        starValue > min && starValue <= current,
      );
      const zeroChosen = input.dataset.ftZero === "1";
      button.classList.toggle(
        "is-selected",
        starValue === current && (current > min || zeroChosen),
      );
      button.setAttribute(
        "aria-pressed",
        Number(button.dataset.value) === current ? "true" : "false",
      );
    }
  };

  for (let index = 0; index < count; index += 1) {
    const starValue = min + index;
    const button = document.createElement("button");
    button.type = "button";
    button.className = STAR_CLASS;
    button.dataset.value = String(min + index);
    button.setAttribute(
      "aria-label",
      `${starValue} star${starValue === 1 ? "" : "s"}`,
    );
    const icon = document.createElement("span");
    icon.className = "iconf-star-9";
    icon.setAttribute("aria-hidden", "true");
    button.appendChild(icon);

    button.addEventListener("click", () => {
      // Clicking the active rating clears it back to 0. The "0" star is also
      // the answer "0", so an untouched one stores 0 and clicking it again
      // removes that answer.
      const zeroAnswer = input.dataset.ftZero === "1";
      const isCurrent =
        value() === starValue && (starValue > min || zeroAnswer);
      const next = isCurrent ? min : starValue;
      if (!isCurrent && starValue === min) input.dataset.ftZero = "1";
      else delete input.dataset.ftZero;
      input.value = String(next);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      paint(next);
    });
    buttons.push(button);

    const cell = document.createElement("span");
    cell.className = "ft-star-cell";
    const number = document.createElement("span");
    number.className = "ft-star-num";
    number.textContent = String(starValue);
    cell.append(button, number);
    group.appendChild(cell);
  }

  // One hover handler for the whole group: per-button enter/leave flickers
  // when the pointer crosses the inner icon span.
  group.addEventListener("mouseover", (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>(
      `.${STAR_CLASS}`,
    );
    if (!target) return;
    paint(Number(target.dataset.value));
  });
  group.addEventListener("mouseleave", () => paint(value()));

  group.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = Math.min(
      max,
      Math.max(min, value() + (event.key === "ArrowRight" ? 1 : -1)),
    );
    input.value = String(next);
    // Stepping down to 0 is an explicit "0" answer, not an empty criterion.
    if (next === min) input.dataset.ftZero = "1";
    else delete input.dataset.ftZero;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    paint(next);
    buttons[Math.max(0, Math.min(count - 1, next - min))]?.focus();
  });

  const valueLabel = document.createElement("span");
  valueLabel.className = "ft-star-value";
  const syncValue = (): void => {
    const rated = Number(input.value);
    const zeroChosen = input.dataset.ftZero === "1";
    const show = rated > 0 || zeroChosen;
    valueLabel.hidden = !show;
    valueLabel.textContent = show ? `${rated} / ${max}` : "";
  };
  input.addEventListener("input", syncValue);
  input.addEventListener("change", syncValue);
  syncValue();
  group.appendChild(valueLabel);

  paint(value());
  return group;
}

function decorate(): void {
  const form = document.querySelector<HTMLFormElement>("#feedback_form");
  if (!form) return;
  injectStyles();

  // Inline validation: "can't be blank" under the comment and a hint under
  // each unrated criterion, shown once the user has touched the form.
  const textarea = form.querySelector<HTMLTextAreaElement>("#feedback_comment");
  let commentError: HTMLElement | null = null;
  if (textarea) {
    commentError = document.createElement("div");
    commentError.className = "ft-field-error";
    commentError.textContent = "Comment can't be blank";
    commentError.hidden = true;
    textarea.after(commentError);
  }
  // The submit button stays disabled until the comment and at least one
  // rating are filled.
  const submit = form.querySelector<HTMLButtonElement>(
    'button[type="submit"], .btn-info',
  );

  // One shared rating error, placed right under the last rating row.
  const ratingError = document.createElement("div");
  ratingError.className = "ft-field-error";
  ratingError.hidden = true;
  const identity = form
    .closest(".row")
    ?.querySelector<HTMLElement>(".col-sm-2.text-center");
  const badgeHost = identity ?? form;
  // Reuse the badge when decorate() runs twice instead of stacking duplicates.
  const existingBadge = badgeHost.querySelector<HTMLElement>(".ft-total-badge");
  const totalBadge = existingBadge ?? document.createElement("div");
  if (!existingBadge) {
    totalBadge.className = "ft-total-badge";
    badgeHost.appendChild(totalBadge);
  }
  totalBadge.hidden = true;

  // A criterion counts as answered once it is above 0 or the user explicitly
  // picked the "0" star; the range input defaults to 0, which is unrated.
  const isAnswered = (input: HTMLInputElement): boolean =>
    Number(input.value) > 0 || input.dataset.ftZero === "1";

  const syncSubmit = (): void => {
    if (!submit) return;
    const comment = textarea?.value ?? "";
    const ratings = [
      ...form.querySelectorAll<HTMLInputElement>("input.star-range"),
    ];
    const answered = ratings.filter(isAnswered);
    const commentEmpty = comment.trim() === "";
    submit.disabled = commentEmpty || answered.length === 0;

    // Always reflect the current validity, not just after interaction.
    if (textarea && commentError) {
      commentError.hidden = !commentEmpty;
      textarea.setAttribute("aria-invalid", commentEmpty ? "true" : "false");
    }
    // Average only the answered criteria so untouched rows don't drag the
    // score down while the form is still being filled.
    const answeredTotal = answered.reduce(
      (sum, input) => sum + (Number(input.value) || 0),
      0,
    );
    const perCriterion = Number(ratings[0]?.max || 4);
    const average = answered.length ? answeredTotal / answered.length : 0;
    const ratio = perCriterion ? average / perCriterion : 0;
    totalBadge.hidden = answered.length === 0;
    if (answered.length > 0) {
      const tone = scoreTone(ratio);
      totalBadge.classList.toggle("is-low", tone === "low");
      totalBadge.classList.toggle("is-mid", tone === "mid");
      totalBadge.classList.toggle("is-high", tone === "high");
      totalBadge.replaceChildren(
        document.createTextNode(average.toFixed(1)),
        Object.assign(document.createElement("small"), {
          textContent: ` / ${perCriterion}`,
        }),
      );
    }

    const unrated = ratings.length - answered.length;
    ratingError.hidden = unrated === 0;
    ratingError.textContent = `Please rate ${unrated} more ${
      unrated === 1 ? "criterion" : "criteria"
    }`;
  };
  if (!form.dataset.ftSubmitGuard) {
    form.dataset.ftSubmitGuard = "1";
    form.addEventListener("input", syncSubmit);
    form.addEventListener("change", syncSubmit);
  }

  for (const input of form.querySelectorAll<HTMLInputElement>(
    "input.star-range",
  )) {
    const group = input.closest(".form-group");
    if (!group || group.querySelector(`.${STARS_CLASS}`)) continue;
    const stars = buildStars(input);
    const help = group.querySelector(".help-block");
    if (help) help.after(stars);
    else group.appendChild(stars);

  }

  const ratingGroups = [
    ...form.querySelectorAll<HTMLElement>(".form-group"),
  ].filter((group) => group.querySelector("input.star-range"));
  const lastGroup = ratingGroups[ratingGroups.length - 1];
  if (lastGroup) lastGroup.after(ratingError);
  else form.appendChild(ratingError);

  syncSubmit();
}

export function initEventFeedback(): void {
  if (document.getElementById("feedback_form")) {
    decorate();
    return;
  }
  const observer = new MutationObserver(() => {
    if (!document.getElementById("feedback_form")) return;
    observer.disconnect();
    decorate();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}
