/**
 * Team members on the project page: Intra only renders the avatar (the login
 * lives in a tooltip). Turn each item into a small card with the picture and
 * the login, inside a wrapping row.
 */

const NAME_CLASS = "ft-pp-user-name";
const ROW_CLASS = "ft-pp-team-users";

/** Group sibling member cards so they wrap onto new rows instead of overflowing. */
function wrapMembers(item: HTMLElement): void {
  const parent = item.parentElement;
  if (!parent || parent.classList.contains(ROW_CLASS)) return;
  const members = [...parent.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      child.classList.contains("team-user-item"),
  );
  if (!members.length) return;

  const row = document.createElement("div");
  row.className = ROW_CLASS;
  members[0].before(row);
  for (const member of members) row.appendChild(member);
}

export function decorateTeamUsers(): void {
  const items = [
    ...document.querySelectorAll<HTMLElement>(".team-user-item"),
  ];
  for (const item of items) wrapMembers(item);

  for (const item of items) {
    if (item.dataset.ftUser) continue;
    const link = item.querySelector<HTMLAnchorElement>('a[href*="/users/"]');
    const avatar = item.querySelector<HTMLElement>(".bg-image-item");
    const login =
      avatar?.dataset.tooltipLogin?.trim() ||
      link?.href.split("/").filter(Boolean).pop() ||
      "";
    if (!login) continue;

    const name = document.createElement("span");
    name.className = NAME_CLASS;
    name.textContent = login;
    (link ?? avatar ?? item).insertAdjacentElement("afterend", name);

    // The whole card opens the profile; the avatar link keeps working too.
    item.addEventListener("click", (event) => {
      if ((event.target as Element | null)?.closest("a")) return;
      const profile = item.querySelector<HTMLAnchorElement>(
        'a[href*="/users/"]',
      );
      if (profile) window.location.assign(profile.href);
    });
    item.dataset.ftUser = "1";
  }
}
