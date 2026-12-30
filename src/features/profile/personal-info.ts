import { getConfig } from "../../config.ts";
import { openClusterDialog } from "../clusters/map-dialog.ts";
import { addFriend, removeFriend, isFriend } from "../friends/friends.ts";
import { getCloudLogin } from "../account/account.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import HOLY_GRAPH_SVG from "../../assets/svg/graph-star.svg?raw";
import MAP_SVG from "../../assets/svg/map.svg?raw";
import USER_COG_SVG from "../../assets/svg/user-cog.svg?raw";
import FRIENDS_SVG from "../../assets/svg/friends.svg?raw";
import PLUS_SVG from "../../assets/svg/plus.svg?raw";
import CHECK_SVG from "../../assets/svg/check.svg?raw";
import { isBetaV2Active } from "../beta/features.ts";

function getProfileLogin(): string {
  return getLoginFromPage() ?? "";
}

export async function initFriendBadge() {
  const pathParts = location.pathname.split("/").filter(Boolean);
  if (pathParts[0] !== "users" || !pathParts[1]) return;

  const targetLogin = pathParts[1];
  const myLogin = await getCloudLogin();
  if (!myLogin || targetLogin === myLogin) return;

  const container = document.querySelector<HTMLElement>(
    ".flex.flex-col.justify-center.gap-4",
  );
  if (!container) return;
  if (container.querySelector("[data-ft-friend]")) return;

  const betaV2 = await isBetaV2Active();
  let friendState = false;

  const btn = document.createElement("button");
  btn.setAttribute("data-ft-friend", "");
  btn.setAttribute("data-state", "closed");
  btn.className = "cursor-default py-1.5";

  const row = document.createElement("div");
  row.className = "flex flex-row items-center gap-1";

  const textDiv = document.createElement("div");
  textDiv.className = "text-white ft-friend-text";
  textDiv.style.whiteSpace = "nowrap";

  const render = () => {
    const actionLabel = friendState ? "Remove friend" : "Add friend";
    const betaLabel = friendState ? "Added" : "Add";
    const svg = betaV2
      ? friendState
        ? FRIENDS_SVG
        : PLUS_SVG
      : friendState
        ? CHECK_SVG
        : PLUS_SVG;
    row.replaceChildren();
    row.insertAdjacentHTML("beforeend", svg);
    const svgEl = row.querySelector("svg");
    if (svgEl) {
      svgEl.setAttribute("width", "15");
      svgEl.setAttribute("height", "15");
    }
    textDiv.textContent = betaV2 ? betaLabel : actionLabel;
    row.appendChild(textDiv);
    if (betaV2 && friendState) {
      const x = document.createElement("span");
      x.className = "ft-friend-remove-x";
      x.textContent = "×";
      const removeLabel = document.createElement("span");
      removeLabel.className = "ft-friend-remove-label";
      removeLabel.textContent = "Remove";
      row.appendChild(x);
      row.appendChild(removeLabel);
    }
    btn.title = `${actionLabel} (${targetLogin})`;
    btn.setAttribute("aria-label", `${actionLabel} (${targetLogin})`);
    btn.style.pointerEvents = "";
    btn.style.opacity = "";
  };

  btn.addEventListener("click", async () => {
    btn.style.pointerEvents = "none";
    btn.style.opacity = "0.5";
    try {
      if (friendState) {
        await removeFriend(targetLogin);
      } else {
        await addFriend(targetLogin);
      }
      friendState = !friendState;
      render();
    } catch {
      btn.style.pointerEvents = "";
      btn.style.opacity = "";
    }
  });

  btn.appendChild(row);
  container.prepend(btn);
  render();

  isFriend(targetLogin).then((already) => {
    friendState = already;
    render();
  });
}

export async function initShortcutButtons() {
  const container = document.querySelector<HTMLElement>(
    ".border.border-ft-gray-border.bg-ft-gray\\/50.rounded-xl.flex.justify-center.items-center.w-full:not(#ft-freeze-card)",
  );
  if (!container || container.hasAttribute("data-ft-shortcuts")) return;

  const openNewTab = await getConfig("ADVANCED_OPEN_LINKS_NEW_TAB");

  const login = getProfileLogin();
  if (!login) return;

  container.setAttribute("data-ft-shortcuts", "");
  while (container.firstChild) container.removeChild(container.firstChild);

  const style = document.createElement("style");
  style.textContent = `
    [data-ft-shortcuts] {
      flex-wrap: wrap !important;
    }
    [data-ft-shortcuts].ft-shortcuts-column {
      flex-direction: column !important;
      align-items: center !important;
    }
    [data-ft-shortcuts].ft-shortcuts-column > div {
      width: 100%;
    }
    [data-ft-shortcuts].ft-shortcuts-column a {
      width: 100%;
      justify-content: center;
      box-sizing: border-box;
    }
    [data-ft-shortcuts] a {
      border: 3px solid var(--user-color, hsl(var(--legacy-main))) !important;
      border-radius: 0.5rem;
      color: inherit;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
    }
    [data-ft-shortcuts] a svg {
      width: 20px;
      height: 20px;
      flex: none;
    }
    [data-ft-shortcuts] a svg:not([fill="none"]) {
      fill: currentColor !important;
    }
    [data-ft-shortcuts].ft-shortcuts-icons a span {
      display: none !important;
    }
  `;
  container.appendChild(style);

  const labelWidths = new WeakMap<Element, number>();
  const fitShortcuts = () => {
    const items = Array.from(container.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el.tagName === "DIV",
    );
    let iconWidth = 0;
    let labelWidth = 0;
    for (const item of items) {
      const itemStyle = getComputedStyle(item);
      const link = item.querySelector<HTMLElement>("a");
      let width =
        (parseFloat(itemStyle.paddingLeft) || 0) +
        (parseFloat(itemStyle.paddingRight) || 0);
      if (link) {
        const cs = getComputedStyle(link);
        width +=
          (parseFloat(cs.paddingLeft) || 0) +
          (parseFloat(cs.paddingRight) || 0) +
          (parseFloat(cs.borderLeftWidth) || 0) +
          (parseFloat(cs.borderRightWidth) || 0) +
          (parseFloat(cs.gap) || 0);
        const svg = link.querySelector("svg");
        if (svg) width += svg.getBoundingClientRect().width;
        const span = link.querySelector("span");
        if (span) {
          let spanWidth = labelWidths.get(span);
          if (spanWidth === undefined && getComputedStyle(span).display !== "none") {
            const range = document.createRange();
            range.selectNodeContents(span);
            spanWidth = range.getBoundingClientRect().width;
            if (spanWidth > 0) labelWidths.set(span, spanWidth);
          }
          labelWidth += spanWidth ?? 0;
        }
      }
      iconWidth += width;
    }
    const rect = container.getBoundingClientRect();
    const visibleWidth =
      typeof window !== "undefined" ? window.innerWidth - rect.left : rect.width;
    const available = Math.max(
      0,
      Math.min(container.clientWidth, visibleWidth),
    );
    const withLabels = iconWidth + labelWidth;
    const pushedOffScreen =
      typeof window !== "undefined" && rect.right > window.innerWidth + 1;
    const hideLabels =
      pushedOffScreen || (available > 0 && withLabels > available + 1);
    const stack = hideLabels && iconWidth > available + 1;
    container.classList.toggle("ft-shortcuts-icons", hideLabels);
    container.classList.toggle("ft-shortcuts-column", stack);
  };

  const makeButton = (
    href: string,
    svg: string,
    label: string,
    openNewTab: boolean,
  ) => {
    const div = document.createElement("div");
    div.className = "py-3 px-4 hover:text-legacy-main";
    const a = document.createElement("a");
    a.href = href;
    if (openNewTab) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.insertAdjacentHTML("beforeend", svg);
    const span = document.createElement("span");
    span.textContent = label;
    a.appendChild(span);
    div.appendChild(a);
    container.appendChild(div);
  };

  makeButton(
    `https://projects.intra.42.fr/projects/graph?login=${login}`,
    HOLY_GRAPH_SVG,
    "Holy Graph",
    openNewTab,
  );
  (() => {
    const div = document.createElement("div");
    div.className = "py-3 px-4 hover:text-legacy-main";
    const a = document.createElement("a");
    a.href = "#";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      try {
        openClusterDialog();
      } catch (err) {}
    });
    a.insertAdjacentHTML("beforeend", MAP_SVG);
    const span = document.createElement("span");
    span.textContent = "Clusters";
    a.appendChild(span);
    div.appendChild(a);
    container.appendChild(div);
  })();
  makeButton(
    "https://profile.intra.42.fr/users/me/edit",
    USER_COG_SVG,
    "Settings",
    openNewTab,
  );

  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(fitShortcuts);
    observer.observe(container);
    if (container.parentElement) observer.observe(container.parentElement);
  }
  window.addEventListener("resize", fitShortcuts, { passive: true });
  fitShortcuts();
  if (typeof requestAnimationFrame !== "undefined") {
    requestAnimationFrame(fitShortcuts);
  }
}
