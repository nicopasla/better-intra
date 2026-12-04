/**
 * Intra's Highcharts panels (e.g. profile → correction point historics) ship
 * hard-coded colours: a white plot background, grey gridlines and dark labels
 * as SVG presentation attributes. With the extension's theme the chart ends up
 * as a white slab in a dark page. CSS declarations beat those attributes, so
 * one stylesheet re-tints every chart.
 */

const STYLE_ID = "ft-highcharts-theme";

const CSS = `
.highcharts-container {
  font-family: inherit !important;
}
.highcharts-background,
.highcharts-plot-background {
  fill: transparent !important;
}
.highcharts-plot-border,
.highcharts-plot-line {
  stroke: color-mix(in srgb, CanvasText 12%, transparent) !important;
}
.highcharts-grid path {
  stroke: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
.highcharts-axis path,
.highcharts-axis-line,
.highcharts-tick,
.highcharts-crosshair {
  stroke: color-mix(in srgb, CanvasText 22%, transparent) !important;
}
.highcharts-axis-labels text,
.highcharts-axis-title,
.highcharts-xaxis-title,
.highcharts-yaxis-title,
.highcharts-legend text,
.highcharts-subtitle {
  fill: CanvasText !important;
  color: CanvasText !important;
}
.highcharts-axis-labels text {
  opacity: 0.7;
}
.highcharts-title {
  fill: CanvasText !important;
  color: CanvasText !important;
  font-size: 15px !important;
  font-weight: 700 !important;
}
.highcharts-legend text {
  font-weight: 600 !important;
}
.highcharts-series path[stroke] {
  stroke: var(--theme-color, #00babc) !important;
  stroke-width: 1.5 !important;
}
.ft-chart-point {
  fill: var(--theme-color, #00babc) !important;
}
.highcharts-markers path {
  fill: var(--theme-color, #00babc) !important;
  stroke: none !important;
  /* Highcharts draws 8px marker paths: shrink them around their own centre. */
  transform-box: fill-box;
  transform-origin: center;
  transform: scale(0.45);
}
/* Tooltip box: canvas surface instead of the near-white default. */
.highcharts-tooltip > path:last-of-type {
  fill: Canvas !important;
  stroke: color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent) !important;
}
.highcharts-tooltip text,
.highcharts-tooltip tspan {
  fill: CanvasText !important;
  color: CanvasText !important;
}
`;

/**
 * Highcharts draws markers as ~8px paths and CSS transforms on them are not
 * reliable across engines: swap each one for a small circle at its centre.
 */
function shrinkMarkers(): void {
  const svgNS = "http://www.w3.org/2000/svg";
  for (const path of document.querySelectorAll<SVGPathElement>(
    ".highcharts-markers > path",
  )) {
    if (path.dataset.ftSmall === "1") continue;
    const box = path.getBBox();
    if (!box.width || !box.height) continue;
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", String(box.x + box.width / 2));
    circle.setAttribute("cy", String(box.y + box.height / 2));
    circle.setAttribute("r", "2.2");
    circle.setAttribute("class", "ft-chart-point");
    circle.dataset.ftSmall = "1";
    path.replaceWith(circle);
  }
}

/** Injects the chart theme once per document. */
export function initHighchartsTheme(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(style);

  const apply = (): void => shrinkMarkers();
  apply();
  // Highcharts re-renders on resize/reflow.
  window.addEventListener("resize", () => window.setTimeout(apply, 120));
}
