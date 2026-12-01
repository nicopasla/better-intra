/**
 * Moulinette results arrive as one long `test_x: OK | test_y: Error…` span,
 * coloured entirely red. Split it into a green "passed" block and a red
 * "failed" block, grouping identical failure messages.
 */

const WRAP_CLASS = "ft-pp-tests";

type Entry = { name: string; value: string };

function parse(text: string): Entry[] {
  return text
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf(":");
      return index === -1
        ? { name: part, value: "" }
        : {
            name: part.slice(0, index).trim(),
            value: part.slice(index + 1).trim(),
          };
    });
}

function isPass(entry: Entry): boolean {
  const value = entry.value.trim();
  return (
    /(^|\s)OK$/i.test(value) ||
    /^\d+\s*\/\s*\d+\s+(correct\s+functions|functions?\s+correct)/i.test(value)
  );
}

function looksLikeResults(entries: Entry[]): boolean {
  return entries.some(
    (entry) =>
      /(^|\s)OK$/i.test(entry.value) ||
      /^KO\b/i.test(entry.value) ||
      /^\d+\s*\/\s*\d+/i.test(entry.value),
  );
}

function title(text: string): HTMLElement {
  const heading = document.createElement("div");
  heading.className = "ft-pp-tests-title";
  heading.textContent = text;
  return heading;
}

function passedSection(entries: Entry[]): HTMLElement {
  const group = document.createElement("div");
  group.className = "ft-pp-tests-group is-ok";
  group.appendChild(title(`Passed (${entries.length})`));

  const list = document.createElement("div");
  list.className = "ft-pp-tests-chips";
  for (const entry of entries) {
    const score = entry.value.match(/^\d+\s*\/\s*\d+/)?.[0];
    const name = entry.name.replace(/^test_/, "");
    const item = document.createElement("span");
    item.className = "ft-pp-test is-ok";
    item.textContent = score ? `${name} ${score}` : name;
    list.appendChild(item);
  }
  group.appendChild(list);
  return group;
}

function failedSection(entries: Entry[]): HTMLElement {
  const group = document.createElement("div");
  group.className = "ft-pp-tests-group is-ko";
  group.appendChild(title(`Failed (${entries.length})`));

  const list = document.createElement("div");
  list.className = "ft-pp-tests-list";

  // Group identical messages ("KO (Does not compile)") so the reason is not
  // repeated once per test.
  const byReason = new Map<string, string[]>();
  for (const entry of entries) {
    // "KO (Does not compile), KO (Does not compile)" is the same reason twice.
    const parts = (entry.value || "failed")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    const unique = parts.filter((part) => {
      const key = part.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const reason = unique.join(", ") || "failed";
    const names = byReason.get(reason) ?? [];
    names.push(entry.name);
    byReason.set(reason, names);
  }

  for (const [reason, names] of byReason) {
    const box = document.createElement("div");
    box.className = "ft-pp-fail-group";
    const head = document.createElement("div");
    head.className = "ft-pp-fail-reason";
    head.textContent = `${reason} · ${names.length}`;
    const detail = document.createElement("div");
    detail.className = "ft-pp-fail-names";
    for (const name of names) {
      const chip = document.createElement("span");
      chip.className = "ft-pp-test is-ko";
      chip.textContent = name.replace(/^test_/, "");
      detail.appendChild(chip);
    }
    box.append(head, detail);
    list.appendChild(box);
  }

  group.appendChild(list);
  return group;
}

export function decorateMoulinetteResults(): void {
  for (const comment of document.querySelectorAll<HTMLElement>(
    ".correction-comment-item",
  )) {
    if (comment.querySelector(`.${WRAP_CLASS}`)) continue;
    const span = comment.querySelector(":scope > span");
    if (!span) continue;

    const text = span.textContent?.trim() ?? "";
    const entries = parse(text);
    if (
      entries.length < 2 ||
      !looksLikeResults(entries) ||
      !text.includes("|")
    ) {
      continue;
    }

    const passed = entries.filter(isPass);
    const failed = entries.filter(
      (entry) => !isPass(entry) && entry.value !== "",
    );

    const wrap = document.createElement("div");
    wrap.className = WRAP_CLASS;
    if (passed.length) wrap.appendChild(passedSection(passed));
    if (failed.length) wrap.appendChild(failedSection(failed));

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "ft-pp-tests-toggle";
    toggle.textContent = "Show original";

    const original = document.createElement("div");
    original.className = "ft-pp-tests-original";
    original.textContent = text;
    original.hidden = true;

    toggle.addEventListener("click", () => {
      original.hidden = !original.hidden;
      toggle.textContent = original.hidden ? "Show original" : "Hide original";
    });

    wrap.append(toggle, original);
    comment.replaceChildren(wrap);
  }
}
