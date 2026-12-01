/**
 * Team cards: show the evaluators' pictures (with their mark) in the header,
 * so a collapsed team already tells who corrected it and how.
 */

const WRAP_CLASS = "ft-pp-correctors";
const CHIP_CLASS = "ft-pp-corrector";

/** Styled tooltip (CSS-only, works from the isolated content script world). */
function attachTooltip(el: HTMLElement, text: string): void {
  if (!text) return;
  el.dataset.ftTooltip = text;
}

export function decorateTeamCorrectors(): void {
  for (const team of document.querySelectorAll<HTMLElement>(".team-item")) {
    const header = team.querySelector<HTMLElement>(".team-header");
    const row = header?.querySelector<HTMLElement>(":scope > div");
    if (!row) continue;

    const seen = new Set<string>();
    const wrap = document.createElement("span");
    wrap.className = WRAP_CLASS;

    for (const corrected of team.querySelectorAll<HTMLElement>(
      ".corrected-item",
    )) {
      const avatar = corrected.querySelector<HTMLElement>(".bg-image-item");
      const image = avatar?.style.backgroundImage;
      if (!image) continue;
      const login = (
        avatar?.dataset.tooltipLogin ||
        avatar?.getAttribute("data-original-title") ||
        avatar?.getAttribute("title") ||
        ""
      ).trim();
      const key = login || image;
      if (seen.has(key)) continue;
      seen.add(key);

      const chip = document.createElement("span");
      chip.className = CHIP_CLASS;
      attachTooltip(chip, login);

      const picture = document.createElement("span");
      picture.className = "ft-pp-corrector-pic";
      picture.style.backgroundImage = image;
      chip.appendChild(picture);

      const markEl = corrected.querySelector<HTMLElement>(
        ".corrected-header .pull-right",
      );
      const noteText = markEl?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const danger =
        markEl?.classList.contains("text-danger") ||
        Boolean(markEl?.querySelector(".text-danger"));
      const success =
        !danger &&
        (markEl?.classList.contains("text-success") ||
          Boolean(markEl?.querySelector(".text-success")));
      if (danger) chip.classList.add("is-danger");
      else if (success) chip.classList.add("is-success");

      if (noteText) {
        const note = document.createElement("span");
        note.className = "ft-pp-corrector-note";
        note.textContent = noteText;
        chip.appendChild(note);
      }

      wrap.appendChild(chip);
    }

    if (!seen.size) continue;

    // Rebuild on every pass so late-rendered corrections (e.g. moulinette)
    // show up without duplicating the row.
    const existing = row.querySelector(`.${WRAP_CLASS}`);
    if (existing) {
      existing.replaceWith(wrap);
      continue;
    }
    const mark = row.querySelector(".team-mark");
    if (mark) row.insertBefore(wrap, mark);
    else row.appendChild(wrap);
  }
}
