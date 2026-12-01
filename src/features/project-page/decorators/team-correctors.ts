/**
 * Team cards: show the evaluators' pictures (with their mark) in the header,
 * so a collapsed team already tells who corrected it and how. When the row is
 * crowded, fall back to plain pictures (no scores).
 */

import robotSvg from "../../../assets/svg/robot.svg?raw";
import robotBrokenSvg from "../../../assets/svg/robot-broken.svg?raw";

const WRAP_CLASS = "ft-pp-correctors";
const CHIP_CLASS = "ft-pp-corrector";

type Candidate = {
  login: string;
  image: string;
  note: string;
  danger: boolean;
  success: boolean;
};

let listenersBound = false;
function bindListeners(): void {
  if (listenersBound) return;
  listenersBound = true;
  window.addEventListener("resize", () => {
    document
      .querySelectorAll<HTMLElement>(`.${WRAP_CLASS}`)
      .forEach((strip) => fit(strip));
  });
}

/** When the full cards do not fit, drop to plain pictures (no score). */
function fit(strip: HTMLElement): void {
  if (!strip.isConnected) return;
  strip.classList.remove("is-compact");

  // Measure the natural width of every chip: scrollWidth can equal
  // clientWidth when the browser shrinks the flex line.
  const gap = parseFloat(getComputedStyle(strip).columnGap || "8") || 8;
  const needed = [...strip.children].reduce((sum, child, index) => {
    const width = (child as HTMLElement).getBoundingClientRect().width;
    return sum + width + (index ? gap : 0);
  }, 0);
  const available = strip.clientWidth;
  if (needed > available + 1) {
    strip.classList.add("is-compact");
  }
}

function attachTooltip(el: HTMLElement, text: string): void {
  if (!text) return;
  el.dataset.ftTooltip = text;
}

function imageUrl(image: string): string {
  const match = image.match(/url\((["']?)([\s\S]*)\1\)/);
  return match ? match[2] : "";
}

const isSvg = (image: string): boolean => image.includes("data:image/svg");

export function decorateTeamCorrectors(): void {
  bindListeners();

  for (const team of document.querySelectorAll<HTMLElement>(".team-item")) {
    const header = team.querySelector<HTMLElement>(".team-header");
    const row = header?.querySelector<HTMLElement>(":scope > div");
    if (!row) continue;

    // Gather evaluators, preferring the SVG avatar when the same login has
    // both a raster and the custom icon.
    const candidates = new Map<string, Candidate>();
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
      const previous = candidates.get(key);
      if (previous && (isSvg(previous.image) || !isSvg(image))) continue;

      const markEl = corrected.querySelector<HTMLElement>(
        ".corrected-header .pull-right",
      );
      const danger =
        markEl?.classList.contains("text-danger") ||
        Boolean(markEl?.querySelector(".text-danger"));

      // Moulinette always uses our robot icons from the repo.
      let resolved = image;
      if (/moulinette/i.test(login)) {
        const svg = danger ? robotBrokenSvg : robotSvg;
        resolved = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
        if (avatar) {
          avatar.style.backgroundImage = resolved;
          avatar.style.backgroundColor = "transparent";
          avatar.style.backgroundSize = "contain";
          avatar.style.backgroundRepeat = "no-repeat";
          avatar.style.backgroundPosition = "center";
        }
      }

      candidates.set(key, {
        login,
        image: resolved,
        note: markEl?.textContent?.replace(/\s+/g, " ").trim() ?? "",
        danger,
        success:
          markEl?.classList.contains("text-success") ||
          Boolean(markEl?.querySelector(".text-success")),
      });
    }

    if (!candidates.size) continue;

    const strip = document.createElement("span");
    strip.className = WRAP_CLASS;
    const signature: string[] = [];

    for (const candidate of candidates.values()) {
      const chip = document.createElement("span");
      chip.className = CHIP_CLASS;
      attachTooltip(chip, candidate.login);

      const picture = document.createElement("img");
      picture.className = "ft-pp-corrector-pic";
      picture.alt = candidate.login || "evaluator";
      picture.src = imageUrl(candidate.image);
      chip.appendChild(picture);

      if (candidate.danger) chip.classList.add("is-danger");
      else if (candidate.success) chip.classList.add("is-success");

      if (candidate.note) {
        const note = document.createElement("span");
        note.className = "ft-pp-corrector-note";
        note.textContent = candidate.note;
        chip.appendChild(note);
      }

      signature.push(`${candidate.login}:${candidate.note}`);
      strip.appendChild(chip);
    }

    const key = signature.join("|");
    const existing = row.querySelector<HTMLElement>(`.${WRAP_CLASS}`);

    // Unchanged evaluators: nothing to rebuild or re-measure. Window resizes
    // are handled by the listener above.
    if (existing && existing.dataset.signature === key) continue;

    strip.dataset.signature = key;
    if (existing) existing.replaceWith(strip);
    else {
      const mark = row.querySelector(".team-mark");
      if (mark) row.insertBefore(strip, mark);
      else row.appendChild(strip);
    }
    requestAnimationFrame(() => fit(strip));
  }
}
