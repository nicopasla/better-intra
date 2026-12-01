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
  }
}
