import { describe, it, expect } from "vitest";
import { parseProjectsMenu } from "../src/features/chrome/projects-menu";
import { matchMovedLink } from "../src/features/chrome/moved-links";

describe("parseProjectsMenu", () => {
  it("reads titled link groups from the projects sidebar", () => {
    const html = `
      <div class="app-sidebar-left">
        <div class="marked-title">Menu</div>
        <div class="projects-menu-list">
          <a class="project-item sidebar-item" href="/projects">My projects</a>
          <a class="project-item sidebar-item" href="/projects/graph">Holy Graph</a>
        </div>
        <div class="marked-title">Your projects</div>
        <div class="projects-menu-list">
          <a href="/projects/libft">libft</a>
        </div>
      </div>`;
    expect(parseProjectsMenu(html)).toEqual([
      {
        title: "Menu",
        items: [
          { name: "My projects", href: "https://projects.intra.42.fr/projects" },
          {
            name: "Holy Graph",
            href: "https://projects.intra.42.fr/projects/graph",
          },
        ],
      },
      {
        title: "Your projects",
        items: [
          { name: "libft", href: "https://projects.intra.42.fr/projects/libft" },
        ],
      },
    ]);
  });

  it("returns nothing when the sidebar is missing", () => {
    expect(parseProjectsMenu("<html><body></body></html>")).toEqual([]);
  });
});

describe("matchMovedLink", () => {
  it("matches the moved apps by hostname", () => {
    expect(
      matchMovedLink("https://elearning.intra.42.fr/piscine")?.label,
    ).toBe("E-learning");
    expect(matchMovedLink("https://stackoverflowteams.com/c/42")?.label).toBe(
      "Forum",
    );
    expect(matchMovedLink("https://companies.intra.42.fr/")?.label).toBe(
      "Companies",
    );
  });

  it("ignores unrelated and non-https links", () => {
    expect(matchMovedLink("https://profile-v3.intra.42.fr/")).toBeNull();
    expect(matchMovedLink("http://companies.intra.42.fr/")).toBeNull();
  });
});
