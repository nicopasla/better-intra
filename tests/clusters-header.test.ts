/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render } from "lit-html";
import { renderTemplate } from "../src/features/clusters/map-dialog/template";
import type { DialogState } from "../src/features/clusters/map-dialog/context";

function makeState(overrides: Partial<DialogState> = {}): DialogState {
  return {
    currentTheme: "dark",
    campusOptions: [
      { id: "12", name: "Brussels", timezone: "Europe/Brussels" },
      { id: "9", name: "Vienna", timezone: "Europe/Vienna" },
    ],
    activeCampusId: "12",
    detectedCampus: "12",
    clusters: [
      { id: "shi", name: "Shi" },
      { id: "fu", name: "Fu" },
    ],
    defaultId: "shi",
    activeCluster: { id: "shi", name: "Shi" },
    activeUsers: [],
    seatPosCache: new Map(),
    occupancyCache: null,
    canReport: true,
    showMarkers: true,
    markersAvailable: true,
    hasMarkers: true,
    ...overrides,
  } as unknown as DialogState;
}

describe("clusters dialog header", () => {
  let host: HTMLElement;
  let shadow: ShadowRoot;

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    shadow = host.attachShadow({ mode: "closed" });
  });

  afterEach(() => host.remove());

  function paint(overrides: Partial<DialogState> = {}): void {
    render(renderTemplate(makeState(overrides)), shadow);
  }

  it("renders the map settings once, not in both header variants", () => {
    paint();

    expect(shadow.querySelectorAll("#settings-panel")).toHaveLength(1);
    expect(shadow.querySelectorAll("#default-cluster-select")).toHaveLength(1);
    expect(shadow.querySelectorAll("#markers-btn")).toHaveLength(1);
    expect(shadow.querySelectorAll("#map-tour-btn")).toHaveLength(1);
    // Settings stays outside; maximize and close share the window-controls card.
    const controls = shadow.getElementById("window-controls")!;
    for (const id of ["maximize-btn", "close-btn"]) {
      expect(controls.querySelector(`#${id}`), id).not.toBeNull();
    }
    expect(controls.querySelector("#settings-btn")).toBeNull();
    expect(shadow.querySelector("#settings-btn")).not.toBeNull();
    // Everything that used to be inline lives in the settings panel now.
    const panel = shadow.getElementById("settings-panel")!;
    expect(panel.querySelector("#default-cluster-select")).not.toBeNull();
    expect(panel.querySelector("#map-tour-btn")).not.toBeNull();
    // Presentation is CSS-only (container query), so the panel carries no
    // inline display that JS would have to keep in sync.
    expect(
      (shadow.getElementById("settings-panel") as HTMLElement).getAttribute(
        "style",
      ),
    ).toBeNull();
  });

  it("keeps the campus button a picker, with the totals as its own chip", () => {
    paint();

    const campus = shadow.getElementById("campus-trigger")!;
    expect(campus.getAttribute("aria-haspopup")).toBe("menu");
    expect(campus.getAttribute("aria-expanded")).toBe("false");
    expect(campus.querySelector("#totals-badge")).toBeNull();
    expect(shadow.getElementById("totals-badge")).not.toBeNull();
  });

  it("labels every icon-only header button", () => {
    paint();

    for (const id of ["close-btn", "maximize-btn", "settings-btn"]) {
      expect(
        shadow.getElementById(id)?.getAttribute("aria-label"),
        id,
      ).toBeTruthy();
    }
  });

  it("keeps the map area inside the themed column", () => {
    paint();

    const root = shadow.querySelector("[data-theme]")!;
    expect(root.querySelector("#map-area")).not.toBeNull();
    expect(root.children.length).toBeGreaterThan(1);
  });

  it("shows the refresh timer as a read-only chip", () => {
    paint();

    const timer = shadow.getElementById("updated-badge")!;
    expect(timer.tagName).toBe("DIV");
    expect(timer.hasAttribute("data-tip")).toBe(false);
    expect(shadow.getElementById("reload-icon")).toBeNull();
  });

  it("lists every cluster plus Active in the default select", () => {
    paint();

    const labels = [
      ...shadow.querySelectorAll("#default-cluster-select option"),
    ].map((option) => option.textContent?.trim());
    expect(labels).toEqual(["SHI", "FU", "ACTIVE"]);
  });
});
