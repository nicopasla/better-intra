/** Left sidebar navigation. */

export const SIDEBAR_CSS = `
/* Left sidebar: section labels and rounded nav rows. */
.app-sidebar-left {
  padding: 10px 8px;
}
.app-sidebar-left .marked-title {
  margin: 14px 8px 6px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.55;
}
.app-sidebar-left .projects-menu-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.app-sidebar-left .projects-menu-list .sidebar-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 10px;
  color: inherit;
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.app-sidebar-left .projects-menu-list .sidebar-item:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.app-sidebar-left .projects-menu-list .sidebar-item.active {
  background: color-mix(in srgb, currentColor 16%, transparent);
}
.app-sidebar-left .project-status-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  opacity: 0.6;
}

`;
