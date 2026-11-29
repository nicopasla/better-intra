let locks = 0;

/** Locks the page behind a modal; reference-counted for stacked dialogs. */
export function lockPageScroll(): void {
  if (locks++ === 0) {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }
}

/** Releases one modal's lock; the page unlocks when the last holder leaves. */
export function unlockPageScroll(): void {
  if (locks === 0) return;
  if (--locks === 0) {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }
}
