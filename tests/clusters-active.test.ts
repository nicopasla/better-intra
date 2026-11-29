/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";
import { renderActiveList } from "../src/features/clusters/map-dialog/render";
import type { DialogState } from "../src/features/clusters/map-dialog/context";
import type { OccupancyEntry } from "../src/features/clusters/map-dialog/render";

function makeState(overrides: Partial<DialogState> = {}): DialogState {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "closed" });
  const mapArea = document.createElement("div");
  mapArea.id = "map-area";
  shadow.appendChild(mapArea);
  return {
    shadow,
    activeCluster: { id: "active", name: "Active" },
    activeFilter: "all",
    activeQuery: "",
    activeUsers: [],
    activeSortMode: "name",
    activeNameDir: "asc",
    activeSinceDir: "desc",
    friends: new Set<string>(),
    me: "me",
    ...overrides,
  } as unknown as DialogState;
}

const users: OccupancyEntry[] = [
  {
    host: "shi-r1-p1",
    login: "alice",
    cdn_uri: "",
    begin_at: "2026-08-17T09:00:00Z",
    end_at: null,
  },
  {
    host: "wifi-campus",
    login: "bob",
    cdn_uri: "",
    begin_at: "2026-08-17T10:30:00Z",
    end_at: null,
  },
];

describe("active list", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("builds an in-flow toolbar and one card per user", () => {
    const state = makeState();
    renderActiveList(state, users);

    const root = state.shadow;
    expect(root.querySelectorAll(".active-card")).toHaveLength(2);
    expect(root.querySelector(".active-toolbar")).not.toBeNull();
    expect(root.querySelectorAll(".active-toolbar-row")).toHaveLength(1);
    expect(root.querySelector(".active-search")).not.toBeNull();
    expect(root.querySelectorAll("[data-active-filter]")).toHaveLength(3);
    expect(root.querySelector(".active-count")?.textContent).toBe("2 online");
    expect(root.querySelector("#sort-name")).not.toBeNull();
    expect(root.querySelector("#sort-since")).not.toBeNull();
  });

  it("shows the seat for seated users and Wi-Fi for wireless ones", () => {
    const state = makeState();
    renderActiveList(state, users);

    const places = [
      ...state.shadow.querySelectorAll(".active-location"),
    ].map((el) => el.textContent);
    expect(places).toEqual(["shi-r1-p1", "Wi-Fi"]);
    expect(state.shadow.querySelector("#map-area .active-card")).not.toBeNull();
  });

  it("jumps to the seat when its location chip is clicked", () => {
    const opened: string[] = [];
    const state = makeState({ onOpenSeat: (seat) => opened.push(seat) });
    renderActiveList(state, users);

    state.shadow
      .querySelector<HTMLButtonElement>(".active-location:not(.is-static)")!
      .click();
    expect(opened).toEqual(["shi-r1-p1"]);
    // A Wi-Fi session has no seat to show.
    expect(
      state.shadow.querySelector<HTMLElement>(".active-location.is-static")
        ?.tagName,
    ).toBe("SPAN");
  });

  it("filters by login without rebuilding the toolbar", () => {
    const state = makeState({ activeUsers: users });
    renderActiveList(state, users);
    const input = state.shadow.querySelector<HTMLInputElement>(".active-search")!;
    const toolbar = state.shadow.querySelector(".active-toolbar");

    input.value = "bob";
    input.dispatchEvent(new Event("input"));

    expect(state.activeQuery).toBe("bob");
    expect(state.shadow.querySelectorAll(".active-card")).toHaveLength(1);
    expect(state.shadow.querySelector(".active-count")?.textContent).toBe(
      "1 / 2",
    );
    expect(state.shadow.querySelector(".active-toolbar")).toBe(toolbar);
  });

  it("explains an empty search instead of showing the empty campus state", () => {
    const state = makeState({ activeQuery: "zzz" });
    renderActiveList(state, users);

    expect(state.shadow.querySelectorAll(".active-card")).toHaveLength(0);
    expect(state.shadow.querySelector(".active-empty")?.textContent).toContain(
      "zzz",
    );
  });

  it("rings a friend's avatar", () => {
    const state = makeState({ friends: new Set(["alice"]) });
    renderActiveList(state, users);

    const avatars = state.shadow.querySelectorAll(".active-avatar");
    expect(avatars[0].classList.contains("is-friend")).toBe(true);
    expect(avatars[1].classList.contains("is-friend")).toBe(false);
  });
});
