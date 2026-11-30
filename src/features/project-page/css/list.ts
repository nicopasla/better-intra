/** Projects list (/projects/list). */

export const LIST_CSS = `
/* Projects list (/projects/list): rows read as cards, filters as chips. */
/* One toolbar row: search on the left, the sort/filter pods to its right. */
.projects-list-container .projects-list--header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
}
.projects-list-container .projects-list--header .projects-search-form {
  display: flex;
  flex: 1 1 auto;
  min-width: 12rem;
  gap: 8px;
  margin: 0;
}
.projects-list-container .projects-list--filters--pod {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  margin-right: 0;
  vertical-align: middle;
}
/* Sort + Filters hug the right edge of the search row. */
.projects-list-container .projects-list--filters--pod:first-of-type {
  margin-left: auto;
}
/* The cursus picker gets its own line under the search/sort row. */
.projects-list-container .projects-list--filters--pod:last-of-type {
  flex: 0 0 100%;
}
.projects-list-container .search-input,
.projects-list-container .sub-btn {
  border-radius: 10px !important;
}
.projects-list-container .projects-search-form .twitter-typeahead {
  flex: 1 1 auto;
  display: block;
}
.projects-list-container .search-input {
  width: 100%;
}
.projects-list-container .projects-search-form .sub-btn {
  flex: 0 0 auto;
}
.projects-list-container .top-legend {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
  white-space: nowrap;
}
.projects-list-container .projects-list--filters--pod .btn-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.projects-list-container .btn--action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 1.9rem;
  padding: 0 10px;
  border-radius: 10px !important;
  /* Intra's .btn-group adds a white seam between buttons; each chip carries
     its own border instead. */
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent) !important;
  margin: 0 !important;
  background: color-mix(in srgb, currentColor 5%, transparent) !important;
  color: inherit !important;
  font-size: 0.75rem;
  text-decoration: none;
}
/* The sort controls are icon-only: square buttons instead of text chips. */
.projects-list-container .btn--action.sort {
  width: 1.9rem;
  min-width: 1.9rem;
  padding: 0;
}
.projects-list-container .btn--action.sort > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1;
}
.projects-list-container .btn--action:hover {
  background: color-mix(in srgb, currentColor 12%, transparent) !important;
}
.projects-list-container .btn--action.active {
  border-color: transparent;
  background: color-mix(in srgb, currentColor 16%, transparent) !important;
}
/* Fixed columns keep hours, XP, labels and actions aligned down the list. */
.projects-list-container .projects-list--list li.project-item {
  display: grid !important;
  width: 100% !important;
  grid-template-columns: minmax(12rem, 1fr) 7.5rem 5rem 6.5rem 8rem 2rem !important;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 8px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.projects-list-container .projects-list--list li.project-item:hover {
  background: color-mix(in srgb, currentColor 7%, transparent);
}
.projects-list-container .projects-list--list li.project-item > * {
  min-width: 0;
}
/* Pin each cell to its column so a row missing one child cannot shift the
   rest of the line. */
.projects-list-container .projects-list--list .project-item .project-name {
  grid-column: 1 !important;
}
.projects-list-container .projects-list--list .project-item .project-duration {
  grid-column: 2 !important;
}
.projects-list-container .projects-list--list .project-item .project-difficulty {
  grid-column: 3 !important;
}
.projects-list-container .projects-list--list .project-item .project-recomendation {
  grid-column: 4 !important;
}
.projects-list-container .projects-list--list .project-item .project-registration-container {
  grid-column: 5 !important;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  grid-column: 6 !important;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  justify-self: end;
}
@media (max-width: 760px) {
  .projects-list-container .project-item {
    display: flex;
    flex-wrap: wrap;
  }
}
/* Intra renders this slot empty (a whitespace node), so :empty never hits:
   flat-hide it or it leaves a phantom indent before the name. */
.projects-list-container .projects-list--list .project-item .project-status {
  display: none;
}
.projects-list-container .projects-list--list .project-item .project-name {
  flex: 1 1 12rem;
  min-width: 0;
  margin: 0 !important;
  padding: 0 !important;
  font-weight: 600;
}
.projects-list-container .project-item .project-name a {
  color: inherit;
  text-decoration: none;
}
/* Duration and XP are the numbers people scan for: give both a chip. */
.projects-list-container .projects-list--list .project-item .project-duration,
.projects-list-container .projects-list--list .project-item .project-difficulty {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 0;
  border-radius: 10px;
  border: 0;
  background: transparent;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}
/* Both values get the same chip box and the same accent. */
.projects-list-container .projects-list--list .project-item .project-duration {
  flex: 0 0 auto !important;
  width: fit-content !important;
  min-width: 0 !important;
  max-width: max-content !important;
  padding: 3px 9px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 16%,
    transparent
  );
  color: var(--theme-color, #00babc) !important;
}
.projects-list-container .projects-list--list .project-item .project-difficulty {
  flex: 0 0 auto !important;
  width: fit-content !important;
  min-width: 0 !important;
  border: 0;
  background: transparent;
  padding: 0;
}
/* XP in the 42 teal, like the rest of the page's accents. */
.projects-list-container .projects-list--list .project-item .project-difficulty span {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 10px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 16%,
    transparent
  );
  color: var(--theme-color, #00babc) !important;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.5;
}
.projects-list-container .project-item .label {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.6;
}
/* Intra nests a second copy of the registration label: keep the first. */
.projects-list-container .project-registration-container .project-registration-container {
  display: none;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  margin-left: auto;
}
.projects-list-container .projects-list--list .project-item .project-actions .btn {
  border-radius: 10px;
}
.projects-list-container .pagination-wrapper {
  margin-top: 12px;
}
.projects-list-container .pagination a {
  border-radius: 10px !important;
}

`;
