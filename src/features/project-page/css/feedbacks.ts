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
  margin-right: 4px;
  font-size: 0.9em;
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

`;
