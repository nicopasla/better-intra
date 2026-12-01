/**
 * Tooltips for the elements we build (corrector cards, avatar links). Rendered
 * as a fixed bubble in <body> so no card/stacking context can clip them.
 */

let bubble: HTMLElement | null = null;
let installed = false;

function hide(): void {
  bubble?.remove();
  bubble = null;
}

function show(target: HTMLElement): void {
  const text = target.dataset.ftTooltip?.trim();
  if (!text) return;
  hide();

  const el = document.createElement("div");
  el.className = "ft-pp-tooltip";
  el.textContent = text;
  document.body.appendChild(el);
  bubble = el;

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
