/**
 * Evaluations: Intra ships the "Evaluated by" header and the comment in one
 * text column, so the header ends up indented beside the evaluator picture and
 * the picture is centred on a mix of evaluation + own feedback. This moves the
 * header to the card's full width, then puts the picture and the evaluator's
 * comment on one row; the user's own feedback stays below.
 */

const EVAL_CLASS = "ft-pp-eval";
const ROW_CLASS = "ft-pp-eval-row";
const FEEDBACK_CLASS = "ft-pp-feedback";
const AVATAR_LINK_CLASS = "ft-pp-avatar-link";

/** Wrap the evaluator picture in a link to their 42 profile. */
function linkAvatar(item: HTMLElement): void {
  const avatar = item.querySelector<HTMLElement>(".bg-image-item");
  if (!avatar || avatar.closest(`a.${AVATAR_LINK_CLASS}`)) return;
  const profile = item.querySelector<HTMLAnchorElement>(
    '.corrected-header a[href*="/users/"]',
  );
  if (!profile) return;

  const link = document.createElement("a");
  link.className = AVATAR_LINK_CLASS;
  link.href = profile.href;
  link.target = "_blank";
  link.rel = "noopener";
  const name = profile.textContent?.trim();
  if (name) {
    link.setAttribute("aria-label", `Open ${name}'s profile`);
  }

  avatar.replaceWith(link);
  link.appendChild(avatar);
}

/** Read the failure reason from Intra's empty `.file-attention` span. */
function takeFlagLabel(badge: HTMLElement): string | null {
  const flag = badge.querySelector<HTMLElement>(".file-attention");
  if (!flag) return null;
  const reason =
    flag.getAttribute("data-original-title") ??
    flag.getAttribute("title") ??
    "";
  const label = reason.replace(/_/g, " ").trim();
  // Intra fills the tooltip attribute after the first pass: keep the span so a
  // later refresh can still read the reason.
  if (!label) return null;
  flag.remove();
  return label;
}

/**
 * Turn Intra's floated grade `<b class="pull-right">` into a single badge in
 * the card's top right: "× incomplete 0%" (icon, flag reason, percentage).
 */
function paintGradeBadge(item: HTMLElement): void {
  const header = item.querySelector<HTMLElement>(
    ".ft-pp-eval .corrected-header",
  );
  if (!header) return;
  const badge = header.querySelector<HTMLElement>(".pull-right");
  if (!badge) return;

  // Undo any chip group from an older pass.
  const group = header.querySelector<HTMLElement>(":scope > .ft-pp-grade-group");
  if (group) {
    header.appendChild(badge);
    group.remove();
  }

  const match = (badge.textContent ?? "").match(/(\d+(?:\.\d+)?)\s*%/);
  if (match) {
    const value = Number(match[1]);
    badge.classList.toggle("is-success", value >= 75);
    badge.classList.toggle("is-danger", value < 75);
  }

  const label = takeFlagLabel(badge);
  const existing = badge.querySelector(".ft-pp-grade-flag");
  // Once the flag span has been consumed there is no label left on later
  // passes: keep the text we already rendered instead of dropping it.
  if (!label) return;

  const percent = [...badge.querySelectorAll<HTMLElement>(":scope > span")].at(
    -1,
  );
  if (existing) {
    existing.textContent = label;
    return;
  }
  const text = document.createElement("span");
  text.className = "ft-pp-grade-flag";
  text.textContent = label;
  text.title = label;
  badge.insertBefore(text, percent ?? null);
}

export function decorateTeamFeedback(): void {
  for (const item of document.querySelectorAll<HTMLElement>(
    ".correction-item > .corrected-item",
  )) {
    if (!item.dataset.ftSplit) {
      const text =
        item.querySelector<HTMLElement>(":scope > .corrected-item-text");
      const headers = text?.querySelectorAll<HTMLElement>(
        ":scope > .corrected-header",
      );
      if (text && headers && headers.length) {
        const [firstHeader, ownHeader] = headers;
        const firstComment = firstHeader.nextElementSibling;
        const avatar = item.querySelector<HTMLElement>(
          ":scope > .bg-image-item",
        );

        // Everything from "Your feedback" onwards, below the row.
        let feedback: HTMLElement | null = null;
        if (ownHeader) {
          feedback = document.createElement("div");
          feedback.className = FEEDBACK_CLASS;
          let node: Element | null = ownHeader;
          while (node) {
            const next: Element | null = node.nextElementSibling;
            feedback.appendChild(node);
            node = next;
          }
        }

        // Picture + the evaluator's comment on one row, under the header.
        const row = document.createElement("div");
        row.className = ROW_CLASS;
        if (avatar) row.appendChild(avatar);
        if (firstComment) row.appendChild(firstComment);

        const evaluation = document.createElement("div");
        evaluation.className = EVAL_CLASS;
        evaluation.append(firstHeader, row);

        const blocks: HTMLElement[] = [evaluation];
        if (feedback) blocks.push(feedback);
        item.replaceChildren(...blocks);
        item.dataset.ftSplit = "1";
      }
    }

    linkAvatar(item);
    paintGradeBadge(item);
  }
}
