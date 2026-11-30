/** Turns "Solo – about 120 hours – 2646 XP" into chips. */

const FACT_CLASS = "ft-pp-fact";

/**
 * Turns "Solo – about 120 hours – 2646 XP" into three chips. Intra ships that
 * summary as one text node, so the split has to happen in the DOM.
 */
export function decorateSummaryFacts(): void {
  for (const item of document.querySelectorAll<HTMLElement>(
    ".project-summary-item",
  )) {
    if (item.querySelector(`.${FACT_CLASS}`)) continue;
    // Leave actions (links, forms) and anything interactive alone.
    if (item.querySelector("a, button, form, input, textarea, select")) {
      continue;
    }
    const text = (item.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!/XP/i.test(text) || !/(hours|days)/i.test(text)) continue;
    const parts = text
      .split(/\s*[–—-]\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length < 2) continue;

    const frag = document.createDocumentFragment();
    for (const part of parts) {
      const chip = document.createElement("span");
      chip.className = FACT_CLASS;
      chip.textContent = part;
      frag.appendChild(chip);
    }
    item.replaceChildren(frag);
  }
}

/** Graph page: Intra's help window (#graph_help) behind a ? button. */
