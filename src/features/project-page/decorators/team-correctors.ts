/**
 * Team cards: show the evaluators' pictures in the header, so a collapsed
 * team already tells who corrected it.
 */

const WRAP_CLASS = "ft-pp-correctors";
const CHIP_CLASS = "ft-pp-corrector";

export function decorateTeamCorrectors(): void {
  for (const team of document.querySelectorAll<HTMLElement>(".team-item")) {
    if (team.dataset.ftCorrectors) continue;
    const header = team.querySelector<HTMLElement>(".team-header");
    const row = header?.querySelector<HTMLElement>(":scope > div");
    if (!row) continue;

    const seen = new Set<string>();
    const wrap = document.createElement("span");
    wrap.className = WRAP_CLASS;

    for (const avatar of team.querySelectorAll<HTMLElement>(
      ".corrected-item .bg-image-item",
    )) {
      const image = avatar.style.backgroundImage;
      if (!image) continue;
      const login = avatar.dataset.tooltipLogin?.trim() ?? "";
      const key = login || image;
      if (seen.has(key)) continue;
      seen.add(key);

      const chip = document.createElement("span");
      chip.className = CHIP_CLASS;
      chip.style.backgroundImage = image;
      if (login) chip.title = login;
      wrap.appendChild(chip);
    }

    if (!seen.size) continue;
    const mark = row.querySelector(".team-mark");
    if (mark) row.insertBefore(wrap, mark);
    else row.appendChild(wrap);
    team.dataset.ftCorrectors = "1";
  }
}
