/**
 * Project statistics: the four Highcharts panels ship expanded and eat half
 * the page. They start collapsed (see the CSS) and this adds the toggle.
 */

const TOGGLE_ID = "ft-pp-charts-toggle";
const ROW_CLASS = "ft-pp-charts-open";

export function initChartCollapse(): void {
  const chart = document.getElementById("project-chart-success");
  const row = chart?.parentElement;
  if (!row || !row.parentElement) return;
  // Already handled (and Intra kept it): nothing to do.
  if (document.getElementById(TOGGLE_ID)) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = TOGGLE_ID;
  button.className = "ft-pp-charts-toggle";

  const sync = (): void => {
    const open = row.classList.contains(ROW_CLASS);
    button.textContent = open ? "Hide statistics" : "Show statistics";
    button.setAttribute("aria-expanded", open ? "true" : "false");
  };

  button.addEventListener("click", () => {
    row.classList.toggle(ROW_CLASS);
    sync();
  });

  sync();
  row.parentElement.insertBefore(button, row);
}
