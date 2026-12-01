/** Left sidebar navigation. */

export const SIDEBAR_CSS = `
/* Left sidebar: section labels and rounded nav rows. */
/* In light mode Intra keeps a dark #1e212a menu: put it back on the theme
   surface so the adaptive text stays readable. */
html:not(.dark) .page-sidebar-fixed-left,
html:not(.dark) .app-sidebar-left {
  background: var(--container-background-color, Canvas) !important;
}
.app-sidebar-left,
.page-sidebar-fixed-left {
  min-width: 0;
  max-width: 100%;
  overflow-x: hidden;
}
.app-sidebar-left {
  padding: 10px 8px;
}
.app-sidebar-left .marked-title {
  margin: 16px 10px 7px;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.55;
}
.app-sidebar-left .projects-menu-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.app-sidebar-left .projects-menu-list .sidebar-item {
  display: flex;
  max-width: 100%;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  /* Inherited colours go grey in light mode: use the adaptive text colour. */
  color: CanvasText !important;
  text-decoration: none;
  font-size: 0.95rem;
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
  color: var(--theme-color, #00babc) !important;
}
/* "Have a problem?" link: the meta help article is not useful here. */
.help-btn,
.btn:has(> .help-btn),
.btn:has(.help-btn),
.help-btn-wrapper:has(.help-btn) {
  display: none !important;
}

/* Top-right user menu: keep the bell and avatar in the same chip language. */
.user-actions .user-action-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.1rem;
  height: 1.1rem;
  padding: 0 4px;
  border-radius: 10px;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1;
}
.user-profile-picture {
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 10px;
  background-size: cover;
  background-position: center;
}
.app-sidebar-left .project-status-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.15rem;
  height: 1.15rem;
  color: inherit;
  opacity: 0.65;
}
/* Inline SVG icons must fill the glyph box instead of their default size. */
.app-sidebar-left .project-status-icon svg,
.app-sidebar-left .sidebar-item svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
}

`;
