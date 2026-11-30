/** Graph help window (#graph_help) behind a ? button. */

export function initGraphHelp(): void {
  const panel = document.getElementById("graph_help");
  if (!panel) return;
  if (document.getElementById("ft-graph-help")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = "ft-graph-help";
  button.textContent = "?";
  button.setAttribute("aria-label", "Graph help");
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", () => {
    const open = panel.dataset.ftOpen === "1";
    if (open) delete panel.dataset.ftOpen;
    else panel.dataset.ftOpen = "1";
    button.setAttribute("aria-expanded", open ? "false" : "true");
  });

  // Sit in the graph's own controls (next to the cursus/search) so the button
  // never floats over the drawing.
  const control = document.getElementById("graph_cursus");
  const host = control?.parentElement ?? null;
  if (host) {
    button.classList.add("ft-graph-help-inline");
    host.appendChild(button);
  } else {
    button.classList.add("ft-graph-help-fixed");
    document.body.appendChild(button);
  }
}

