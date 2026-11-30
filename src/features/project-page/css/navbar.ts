/** Top navbar: the logo and the search stay pinned on every projects page. */

export const NAVBAR_CSS = `
/* Intra lets the project pages scroll the top bar away while the logo stays
   behind: fix the whole bar instead, then offset the page by its height. */
.main-navbar {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 1030 !important;
}
body {
  padding-top: var(--ft-navbar-height, 56px) !important;
}
`;
