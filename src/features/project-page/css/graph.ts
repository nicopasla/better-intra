/** Holy Graph page: canvas, controls, help window, fit switch. */

export const GRAPH_CSS = `
/* The graph canvas is 2400px wide: never let it create a horizontal scroll. */
html:has(.graph-canvas),
body:has(.graph-canvas) {
  overflow-x: hidden !important;
  max-width: 100vw;
  overscroll-behavior-x: none;
}

/* Graph controls: one aligned row of chips. */
.graph_ui_left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  /* The row must span the graph width for margin-left:auto to reach the edge. */
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding-right: 20px;
}
.graph_ui_left .twitter-typeahead {
  align-items: center;
}

/* Graph controls: the cursus/layer selects and the search field share the
   chip look with the ? button. */
#graph_cursus,
#graph_layer {
  height: 2rem;
  padding: 0 8px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
  background: color-mix(in srgb, Canvas 88%, CanvasText 12%);
  color: CanvasText;
  font-size: 0.8rem;
  font-weight: 600;
  vertical-align: middle;
}
#graph_cursus:hover,
#graph_layer:hover {
  /* Keep the surface opaque: a transparent hover made the dark text
     unreadable over the graph canvas. */
  background: color-mix(in srgb, Canvas 80%, CanvasText 20%);
  border-color: color-mix(in srgb, CanvasText 38%, transparent);
}
/* Native dropdown entries need their own explicit colours; on hover the
   browser highlight otherwise leaves the inherited text invisible. */
#graph_cursus option,
#graph_layer option {
  background: Canvas;
  color: CanvasText;
}
#graph_cursus option:checked,
#graph_layer option:checked {
  background: color-mix(in srgb, Canvas 80%, CanvasText 20%);
  color: CanvasText;
}
#graph_search {
  height: 2rem;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
  /* The graph ships transparent inputs with grey text on black. */
  background: Canvas !important;
  color: CanvasText !important;
  -webkit-text-fill-color: CanvasText !important;
  caret-color: CanvasText;
  font-size: 0.8rem;
  font-weight: 600;
  vertical-align: middle;
  opacity: 1 !important;
}
#graph_search::placeholder {
  color: color-mix(in srgb, CanvasText 72%, transparent) !important;
  -webkit-text-fill-color: color-mix(
    in srgb,
    CanvasText 72%,
    transparent
  ) !important;
  opacity: 1;
}
#graph_search_icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
  /* Explicit contrast: the icon colour was inherited from the dark graph. */
  background: Canvas !important;
  color: CanvasText !important;
  vertical-align: middle;
  cursor: pointer;
}

/* Intra's help window (#graph_help) is visible on load: keep it closed until
   our ? button opens it. Intra's own ? trigger is redundant with ours. */
#graph_help {
  display: none !important;
  position: fixed !important;
  top: 100px;
  right: 12px;
  left: auto !important;
  z-index: 10000;
  width: min(92vw, 26rem);
  max-height: min(70vh, 34rem);
  overflow: auto;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 20%, transparent);
  background: Canvas;
  color: CanvasText;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  font-size: 0.85rem;
}
#graph_help[data-ft-open] {
  display: block !important;
}
#graph_help_icon {
  display: none !important;
}
#graph_help table {
  width: 100%;
  border-collapse: collapse;
}
#graph_help th {
  padding: 8px 0 4px;
  text-align: left;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
}
#graph_help td {
  padding: 3px 8px 3px 0;
  vertical-align: top;
}
#graph_help kbd {
  display: inline-block;
  min-width: 1.2rem;
  padding: 0 4px;
  border-radius: 5px;
  border: 1px solid color-mix(in srgb, CanvasText 25%, transparent);
  background: color-mix(in srgb, CanvasText 8%, transparent);
  font-family: var(--font-mono, monospace);
  font-size: 0.75rem;
  text-align: center;
}
#ft-graph-help {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 10px;
  /* Same chip as the search icon next to it. */
  border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
  background: Canvas !important;
  color: CanvasText !important;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}
#ft-graph-fit {
  width: auto;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 25%, transparent);
  background: Canvas;
  color: CanvasText;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}
#ft-graph-fit:hover {
  background: color-mix(in srgb, Canvas 88%, CanvasText 12%);
}
/* Switch state: on = the graph zooms to the in-progress projects on load. */
#ft-graph-fit[aria-pressed="true"],
#ft-graph-fit.is-on {
  border-color: color-mix(in srgb, var(--theme-color, #00babc) 70%, transparent);
  background: color-mix(in srgb, var(--theme-color, #00babc) 20%, Canvas);
  color: var(--theme-color, #00babc);
}
/* Inline in the graph's control row (fallback: top-right corner). */
#ft-graph-fit.ft-graph-help-inline {
  position: static;
  flex: none;
  margin-left: auto;
}
#ft-graph-fit.ft-graph-fit-canvas {
  position: fixed;
  top: 56px;
  right: 12px;
  left: auto;
  bottom: auto;
  z-index: 9999;
  background: color-mix(in srgb, Canvas 92%, CanvasText 8%);
  backdrop-filter: blur(6px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}
#ft-graph-fit.ft-graph-fit-fixed {
  position: fixed;
  left: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 9999;
  background: color-mix(in srgb, Canvas 92%, CanvasText 8%);
  backdrop-filter: blur(6px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}

#ft-graph-help:hover {
  background: color-mix(in srgb, Canvas 88%, CanvasText 12%) !important;
}
/* Prefer the page's own control bar; fall back to a corner button. */
#ft-graph-help.ft-graph-help-inline {
  position: static;
  flex: none;
  margin-left: 8px;
  vertical-align: middle;
}
#ft-graph-help.ft-graph-help-fixed {
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 9999;
}

/* Project popup on the Holy Graph (#graph_description). */
#graph_description {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: Canvas;
  color: CanvasText;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
  max-width: 26rem;
  font-size: 0.85rem;
}
#graph_description .header {
  display: flex;
  width: auto;
  box-sizing: border-box;
  align-items: center;
  gap: 8px;
  /* Bleed into the popup padding so hover covers the whole card width. */
  margin: -12px -14px 8px;
  padding: 12px 14px 8px;
  border-bottom: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  cursor: pointer;
}
#graph_description .header:hover {
  background: color-mix(in srgb, CanvasText 5%, transparent);
  border-radius: 8px;
}
#graph_description .header a {
  color: inherit;
  font-size: 1rem;
  font-weight: 700;
  text-decoration: none;
}
#graph_description .header a:hover {
  color: var(--theme-color, #00babc);
}
#graph_description .header .pull-right {
  display: inline-flex;
  align-items: center;
  flex: none;
  margin-left: auto;
  padding: 2px 9px;
  border: 0;
  border-radius: 10px;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
  font-size: 0.8rem;
  font-weight: 700;
}
#graph_description .content {
  font-size: 0.82rem;
  line-height: 1.55;
  opacity: 0.8;
}
#graph_description .content.description {
  margin-top: 8px;
  opacity: 1;
}
/* XP / duration live in the popup header; prerequisites stay at the bottom. */
#graph_description .header {
  flex-wrap: wrap;
  row-gap: 6px;
}
#graph_description .header .ft-graph-header-facts {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  padding: 0;
}
/* Keep the grade badge right-aligned with the facts, not pushed away from
   them by its own auto margin. */
#graph_description .header:has(.ft-graph-header-facts:not([hidden]))
  .pull-right {
  margin-left: 4px;
}
#graph_description .header .ft-graph-header-facts[hidden] {
  display: none;
}
/* The extra .header class matches the specificity Intra uses for its
   .header span rule, which was winning and shrinking the pills. */
#graph_description .header .ft-graph-fact {
  display: inline-flex;
  flex: none;
  align-items: center;
  padding: 2px 9px;
  border: 0;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}
#graph_description .header .ft-graph-fact--xp {
  background: #7c3aed;
  color: #fff;
}
#graph_description .ft-graph-rules {
  margin-top: 8px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  background: color-mix(in srgb, CanvasText 4%, transparent);
  padding: 6px 9px;
  font-size: 0.78rem;
}
#graph_description .ft-graph-rules[hidden] {
  display: none;
}
#graph_description .ft-graph-rules summary {
  cursor: pointer;
  font-weight: 600;
}
#graph_description .ft-graph-rules p {
  margin: 6px 0 0;
  line-height: 1.5;
  opacity: 0.8;
}
#graph_description #ft-graph-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}
#graph_description .ft-graph-open-project {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 0;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 16%,
    transparent
  );
  color: var(--theme-color, #00babc);
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
}
#graph_description .ft-graph-open-project:hover {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 26%,
    transparent
  );
}
#graph_description .ft-graph-open-project--secondary {
  border-color: color-mix(in srgb, CanvasText 20%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent);
  color: CanvasText;
}
#graph_description .ft-graph-open-project--secondary:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent);
}

.graph-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
}
.graph-legend .legend {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

`;
