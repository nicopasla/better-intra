import { getConfig, setConfig } from "../../../config.ts";

/**
 * Graph fit switch: zooms on the in-progress (blue) projects and remembers the
 * choice across page loads.
 */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseRgb(value: string): Rgb | null {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1].split(/[ ,/]+/).map(Number);
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
  return { r: parts[0], g: parts[1], b: parts[2] };
}

/** Colour the graph paints for "in progress" projects, read off the legend. */
function inProgressColor(): Rgb | null {
  const legend = [...document.querySelectorAll<HTMLElement>(".legend")].find(
    (el) => /progress/i.test(el.className),
  );
  if (!legend) return null;
  const style = getComputedStyle(legend);
  const before = getComputedStyle(legend, "::before");
  const values = [
    style.color,
    style.backgroundColor,
    style.borderColor,
    before.backgroundColor,
    before.borderColor,
  ];
  const chromatic = (rgb: Rgb) =>
    Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b) > 40;
  let fallback: Rgb | null = null;
  for (const value of values) {
    const rgb = parseRgb(value);
    if (!rgb) continue;
    if (rgb.r + rgb.g + rgb.b < 60) continue;
    if (chromatic(rgb)) return rgb;
    fallback ??= rgb;
  }
  return fallback;
}

/** Bounding box of the pixels matching `color` on the graph canvas. */
function colorBox(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  color: Rgb,
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const { width, height } = canvas;
  // Read a downscaled copy: the graph is ~2400x1056, and a full getImageData
  // allocates ~10 MB per attempt. A 1/4 copy is enough to frame the cluster.
  const shrink = 4;
  const smallW = Math.max(1, Math.floor(width / shrink));
  const smallH = Math.max(1, Math.floor(height / shrink));
  let data: Uint8ClampedArray;
  try {
    const buffer = document.createElement("canvas");
    buffer.width = smallW;
    buffer.height = smallH;
    const bufferCtx = buffer.getContext("2d", { willReadFrequently: true });
    if (!bufferCtx) return null;
    bufferCtx.drawImage(canvas, 0, 0, smallW, smallH);
    data = bufferCtx.getImageData(0, 0, smallW, smallH).data;
  } catch {
    return null;
  }

  let minX = smallW;
  let minY = smallH;
  let maxX = -1;
  let maxY = -1;
  let hits = 0;
  for (let y = 0; y < smallH; y += 1) {
    for (let x = 0; x < smallW; x += 1) {
      const i = (y * smallW + x) * 4;
      if (data[i + 3] < 120) continue;
      const diff =
        Math.abs(data[i] - color.r) +
        Math.abs(data[i + 1] - color.g) +
        Math.abs(data[i + 2] - color.b);
      if (diff > 90) continue;
      hits++;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (hits < 5) return null;
  return {
    minX: minX * shrink,
    minY: minY * shrink,
    maxX: Math.min(width, (maxX + 1) * shrink),
    maxY: Math.min(height, (maxY + 1) * shrink),
  };
}

/** Zoom in on the in-progress (blue) projects. */
function zoomToInProgress(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const color = inProgressColor();
  if (!color) return false;
  const box = colorBox(canvas, ctx, color);
  if (!box) return false;

  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  const scaleX = rect.width / canvas.width;
  const scaleY = rect.height / canvas.height;
  const cx = rect.left + ((box.minX + box.maxX) / 2) * scaleX;
  const cy = rect.top + ((box.minY + box.maxY) / 2) * scaleY;

  // How much the blue cluster currently occupies, to pick a zoom depth.
  const boxW = (box.maxX - box.minX) * scaleX;
  const boxH = (box.maxY - box.minY) * scaleY;
  const factor = Math.min(
    (rect.width * 0.7) / Math.max(boxW, 1),
    (rect.height * 0.7) / Math.max(boxH, 1),
  );
  // Already framed: a second click must not zoom any further.
  if (factor <= 1.05) return true;

  const steps = Math.max(
    1,
    Math.min(32, Math.round(Math.log(factor) / Math.log(1.08))),
  );

  const insideX = Math.max(rect.left + 1, Math.min(rect.right - 1, cx));
  const insideY = Math.max(rect.top + 1, Math.min(rect.bottom - 1, cy));
  for (let i = 0; i < steps; i++) {
    canvas.dispatchEvent(
      new WheelEvent("wheel", {
        deltaY: -150,
        deltaMode: 0,
        clientX: insideX,
        clientY: insideY,
        bubbles: true,
        cancelable: true,
        view: window,
      }),
    );
  }
  return true;
}

/** Runs the blue-cluster zoom on the current graph canvas. */
function zoomNow(): boolean {
  const canvas = document.querySelector<HTMLCanvasElement>(".graph-canvas");
  if (!canvas) return false;
  return zoomToInProgress(canvas);
}

/** The graph renders asynchronously: retry until it can be framed. */
function scheduleZoom(attempt = 0): void {
  if (attempt > 25) return;
  if (zoomNow()) return;
  window.setTimeout(() => scheduleZoom(attempt + 1), 300);
}

/** Graph page: a switch that zooms on the in-progress projects. */
export function initGraphFit(): void {
  if (
    !document.querySelector(".graph-canvas") &&
    !document.getElementById("view")
  ) {
    return;
  }
  if (document.getElementById("ft-graph-fit")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = "ft-graph-fit";
  const icon = document.createElement("span");
  icon.textContent = "\u26f6";
  icon.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.textContent = "Zoom on in-progress";
  button.append(icon, label);
  button.setAttribute("aria-label", "Zoom on the in-progress projects");
  button.setAttribute("aria-pressed", "false");
  const control = document.getElementById("graph_cursus");
  const host =
    control?.parentElement ??
    (document.querySelector(".graph_ui_left") as HTMLElement | null);
  if (host) {
    button.classList.add("ft-graph-help-inline");
    host.appendChild(button);
  } else {
    button.classList.add("ft-graph-fit-canvas");
    document.body.appendChild(button);
  }

  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.classList.toggle("is-on", on);
    void setConfig("GRAPH_ZOOM_IN_PROGRESS", on);
    if (on) {
      if (zoomNow()) return;
      scheduleZoom();
      return;
    }
    // Switching off: nothing to undo (the graph keeps its current zoom).
  });

  // Re-apply the saved preference on every graph load.
  void getConfig("GRAPH_ZOOM_IN_PROGRESS").then((on) => {
    if (!on) return;
    button.setAttribute("aria-pressed", "true");
    button.classList.add("is-on");
    scheduleZoom();
  });
}

/** "outstanding" ratings get a star inside the badge. */
