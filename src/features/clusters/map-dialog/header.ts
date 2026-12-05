import type { DialogState } from "./context";
import { clusterLabel, clusterSelectOptions } from "./context";
import { renderTabsRegion, updateTabsOverflow, wireTabs } from "./tabs";

export function rebuildHeader(state: DialogState) {
  const { shadow } = state;
  renderTabsRegion(state);
  const defSel = shadow.getElementById(
    "default-cluster-select",
  ) as HTMLSelectElement | null;
  if (defSel) {
    const options = clusterSelectOptions(state);
    // Same fallback as the template: the stored default may not exist here.
    const selected = options.some((c) => c.id === state.defaultId)
      ? state.defaultId
      : state.activeCluster.id;
    defSel.replaceChildren(
      ...options.map((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = clusterLabel(c);
        opt.selected = c.id === selected;
        return opt;
      }),
    );
  }
  wireTabs(state);
  updateTabsOverflow(state);
}

