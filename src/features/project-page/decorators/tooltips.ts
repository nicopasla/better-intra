/**
 * Tooltips for the elements we build (corrector cards, avatar links). A single
 * fixed bubble in <body> is reused, so hovering never mutates the DOM tree.
 */

let bubble: HTMLElement | null = null;
let installed = false;

function ensureBubble(): HTMLElement {
  if (bubble?.isConnected) return bubble;
  bubble = document.createElement("div");
  bubble.className = "ft-pp-tooltip";
  bubble.hidden = true;
  document.body.appendChild(bubble);
  return bubble;
}

function hide(): void {
  if (bubble) bubble.hidden = true;
}

function show(target: HTMLElement): void {
  const text = target.dataset.ftTooltip?.trim();
  if (!text) return;

  const el = ensureBubble();
  el.textContent = text;
  el.hidden = false;

  const anchor = target.getBoundingClientRect();
  const box = el.getBoundingClientRect();
  const left = Math.min(
    Math.max(6, anchor.left + anchor.width / 2 - box.width / 2),
    window.innerWidth - box.width - 6,
  );
  const top = anchor.top - box.height - 8;
  el.style.left = `${left}px`;
  el.style.top = `${Math.max(6, top)}px`;
}

export function initTooltips(): void {
  if (installed) return;
  installed = true;

  document.addEventListener("mouseover", (event) => {
    const target = (event.target as Element | null)?.closest?.(
      "[data-ft-tooltip]",
    );
    if (target) show(target as HTMLElement);
  });
  document.addEventListener("mouseout", (event) => {
    const target = (event.target as Element | null)?.closest?.(
      "[data-ft-tooltip]",
    );
    if (target) hide();
  });
  window.addEventListener("scroll", hide, true);
}
