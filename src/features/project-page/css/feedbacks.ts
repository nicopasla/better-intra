/** Feedbacks list (/users/<login>/feedbacks). */

export const FEEDBACKS_CSS = `
/* Feedback list (/users/<login>/feedbacks): one card per evaluation. */
.table-item.scaleteam-list-item {
  padding: 12px 14px !important;
  margin-bottom: 10px !important;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.table-item.scaleteam-list-item .header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  line-height: 1.5;
}
.table-item.scaleteam-list-item .header > .pull-right {
  display: inline-flex;
  flex: 0 0 auto;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  float: none !important;
  white-space: nowrap;
}
/* Project name next to the rating: same chip, neutral tone. */
.table-item.scaleteam-list-item .header > .pull-right > b {
  flex: none;
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
}
.table-item.scaleteam-list-item code.rating {
  flex: none;
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: capitalize;
}
/* Scale ratings: green when the evaluator flagged it positive, red otherwise. */
.table-item.scaleteam-list-item code.rating[data-positive] {
  background: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 18%,
    transparent
  );
  color: var(--success-color, #5cb85c);
}
.table-item.scaleteam-list-item code.rating:not([data-positive]) {
  background: color-mix(in srgb, var(--fail-color, #d8636f) 18%, transparent);
  color: var(--fail-color, #d8636f);
}
.ft-pp-star {
  display: inline-flex;
  align-items: center;
  margin-right: 4px;
  color: #fbbf24;
  font-size: 0.9em;
}
.ft-pp-star svg {
  width: 1em;
  height: 1em;
  display: block;
}
.ft-pp-star svg,
.ft-pp-star svg path {
  fill: #fbbf24 !important;
  color: #fbbf24 !important;
}
/* Show button: same size as the project and rating chips beside it. */
.table-item.scaleteam-list-item .header > .pull-right > .btn-xs {
  flex: none;
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.5;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.table-item.scaleteam-list-item .final-mark {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.table-item.scaleteam-list-item .final-mark .rating {
  flex: none;
  min-width: 3.75rem;
  padding: 6px 8px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  text-align: center;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
}
.table-item.scaleteam-list-item .final-mark .comment {
  flex: 1;
  min-width: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  opacity: 0.85;
}
/* The written feedback block under the final mark: same rhythm, so 100 % and
   5 / 5 do not sit on top of each other. */
.table-item.scaleteam-list-item .feedback {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.table-item.scaleteam-list-item .feedback .rating {
  flex: none;
  min-width: 3.75rem;
  padding: 6px 8px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  text-align: center;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
}
.table-item.scaleteam-list-item .feedback .comment {
  flex: 1;
  min-width: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  opacity: 0.85;
}

/* Evaluators' pictures in the collapsed team header. */
.ft-pp-correctors {
  display: inline-flex;
  flex-wrap: nowrap;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  flex: 0 1 auto;
  max-width: 55% !important;
  min-width: 0;
  margin-left: auto;
  overflow: hidden !important;
}
.ft-pp-corrector {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
.ft-pp-corrector-pic {
  display: inline-block;
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 8px !important;
  background-color: color-mix(in srgb, CanvasText 10%, transparent);
  object-fit: cover;
  object-position: center;
}
.ft-pp-corrector-note {
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}
.ft-pp-corrector.is-success .ft-pp-corrector-note {
  color: var(--success-color, #5cb85c);
}
.ft-pp-corrector.is-danger .ft-pp-corrector-note {
  color: var(--fail-color, #d8636f);
}
.ft-pp-corrector.is-success {
  border-color: color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 8%, transparent);
}
.ft-pp-corrector.is-danger {
  border-color: color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 8%, transparent);
}
.ft-pp-correctors.is-compact .ft-pp-corrector {
  gap: 0;
  padding: 0;
  border: 0;
  background: none;
}
.ft-pp-correctors.is-compact .ft-pp-corrector-note {
  display: none;
}
.ft-pp-correctors.is-compact .ft-pp-corrector-pic {
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 10px !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
}
.ft-pp-correctors + .team-mark {
  margin-left: 10px;
}

/* Team members: small cards with the picture and the login. */
.ft-pp-team-users {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
.ft-pp-team-users .team-user-item {
  margin: 0;
}
.team-user-item {
  display: inline-flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 12px;
  min-width: 12rem;
  margin: 0 10px 10px 0;
  padding: 10px 16px 10px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
  vertical-align: middle;
  cursor: pointer;
}
.team-user-item .bg-image-item {
  display: block;
  flex: none;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 12px !important;
  background-size: cover !important;
  background-position: center;
  background-repeat: no-repeat;
}
.ft-pp-user-name {
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}
.team-user-item-actions {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
}
.team-user-item .leader-user {
  color: #f0c419;
  font-size: 1.05rem;
  line-height: 1;
}

/* Pagination: chips instead of Bootstrap's glued blocks. */
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin: 14px 0;
}
.pagination > li {
  display: inline-flex;
  flex: 0 0 auto;
  min-width: 2rem;
  margin: 0;
}
.pagination > li > a,
.pagination > li > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  margin: 0 !important;
  padding: 0 10px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 10px !important;
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
}
.pagination > li > a:hover,
.pagination > li > span:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.pagination > li.active > a,
.pagination > li.active > span {
  border-color: transparent;
  background: var(--theme-color, #00babc);
  color: #fff;
}
.pagination > li.disabled > a,
.pagination > li.disabled > span {
  opacity: 0.4;
  pointer-events: none;
}

`;
