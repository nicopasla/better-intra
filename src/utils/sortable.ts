import Sortable, { type SortableEvent } from "sortablejs";

export interface SortableListOptions {
  onReorder: (from: number, to: number) => void;
  handle?: string;
  filter?: string;
  draggable?: string;
  direction?: "horizontal" | "vertical";
}

function isDraggableItem(el: Element, selector?: string): boolean {
  if (!selector) return true;
  const normalized = selector.startsWith(">") ? selector.slice(1) : selector;
  try {
    return el.matches(normalized);
  } catch {
    return false;
  }
}

function matchesFilter(el: Element, filter?: string): boolean {
  if (!filter) return false;
  return filter.split(",").some((part) => {
    const selector = part.trim();
    if (!selector) return false;
    try {
      return el.matches(selector);
    } catch {
      return false;
    }
  });
}

function draggableChildren(
  parent: Element,
  options: SortableListOptions,
): Element[] {
  return Array.from(parent.children).filter(
    (child) =>
      isDraggableItem(child, options.draggable) &&
      !matchesFilter(child, options.filter),
  );
}

export function createSortable(
  container: HTMLElement,
  options: SortableListOptions,
): Sortable {
  let dragFrom = -1;
  return Sortable.create(container, {
    animation: 150,
    forceFallback: true,
    ghostClass: "ft-sortable-ghost",
    chosenClass: "ft-sortable-chosen",
    dragClass: "ft-sortable-drag",
    fallbackClass: "ft-sortable-fallback",
    handle: options.handle,
    filter: options.filter,
    draggable: options.draggable,
    direction: options.direction,
    onStart: (evt: SortableEvent) => {
      dragFrom = -1;
      const item = evt.item as HTMLElement | undefined;
      const parent = item?.parentElement;
      if (!item || !parent) return;
      dragFrom = draggableChildren(parent, options).indexOf(item);
    },
    onEnd: (evt: SortableEvent) => {
      const item = evt.item as HTMLElement | undefined;
      const parent = item?.parentElement;
      const from = dragFrom;
      dragFrom = -1;
      if (!item || !parent || from < 0) return;
      const to = draggableChildren(parent, options).indexOf(item);
      if (to < 0 || from === to) return;
      options.onReorder(from, to);
    },
  });
}

export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  if (from < 0 || from >= items.length || to < 0 || to >= items.length) {
    return [...items];
  }
  const next = [...items];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next;
}

export function mergeVisibleOrder(
  order: readonly string[],
  visible: readonly string[],
): string[] {
  let i = 0;
  return order.map((name) => {
    if (name.startsWith("-")) return name;
    return i < visible.length ? visible[i++] : name;
  });
}
