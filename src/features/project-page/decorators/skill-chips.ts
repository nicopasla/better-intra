/**
 * Keywords / Skills on the project page: Intra ships them as a paragraph of
 * `<br>`-separated words. Split them so the CSS can show them as chips.
 */

const CHIP_CLASS = "ft-pp-skill";

export function decorateSkillLists(): void {
  for (const list of document.querySelectorAll<HTMLElement>("p.skill-list")) {
    if (list.dataset.ftSkills) continue;

    const parts: string[] = [];
    let buffer = "";
    for (const node of list.childNodes) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName === "BR") {
        parts.push(buffer);
        buffer = "";
        continue;
      }
      buffer += node.textContent ?? "";
    }
    parts.push(buffer);

    const values = parts.map((part) => part.trim()).filter(Boolean);
    if (values.length < 2) continue;

    const frag = document.createDocumentFragment();
    for (const value of values) {
      const chip = document.createElement("span");
      chip.className = CHIP_CLASS;
      chip.textContent = value;
      frag.appendChild(chip);
    }
    list.replaceChildren(frag);
    list.dataset.ftSkills = "1";
  }
}
