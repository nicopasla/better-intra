/**
 * Moulinette results arrive as one long `test_x: OK | test_y: Error…` span,
 * coloured entirely red. Split it into a green "passed" block and a red
 * "failed" block.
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
    /^\d+\s*\/\s*\d+\s+(correct\s+functions|functions?\s+correct)/i.test(
      value,
    )
  );
}

function looksLikeResults(entries: Entry[]): boolean {
  return entries.some((entry) =>
    /(^|\s)OK$/i.test(entry.value) ||
    /^KO\b/i.test(entry.value) ||
    /^\d+\s*\/\s*\d+/i.test(entry.value),
  );
}

function section(
  title: string,
  entries: Entry[],
  kind: "is-ok" | "is-ko",
  chips: boolean,
): HTMLElement {
  const group = document.createElement("div");
  group.className = `ft-pp-tests-group ${kind}`;

  const heading = document.createElement("div");
  heading.className = "ft-pp-tests-title";
  heading.textContent = `${title} (${entries.length})`;
  group.appendChild(heading);

  const list = document.createElement("div");
  list.className = chips ? "ft-pp-tests-chips" : "ft-pp-tests-list";
  for (const entry of entries) {
    const item = document.createElement("span");
    item.className = `ft-pp-test ${kind}`;
    if (chips) {
      const score = entry.value.match(/^\d+\s*\/\s*\d+/)?.[0];
      const name = entry.name.replace(/^test_/, "");
      item.textContent = score ? `${name} ${score}` : name;
    } else {
      item.textContent = entry.name
        ? `${entry.name}: ${entry.value || "failed"}`
        : entry.value;
    }
    list.appendChild(item);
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
    // Only the moulinette summary has several "| name: result" parts.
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

    if (passed.length) {
      wrap.appendChild(section("Passed", passed, "is-ok", true));
    }
    if (failed.length) {
      wrap.appendChild(section("Failed", failed, "is-ko", false));
    }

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
