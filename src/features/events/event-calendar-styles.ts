/**
 * Intra's events calendar renders every card with a narrow date column
 * (`w-20 … text-sm / text-lg`): the day is too small to read at a glance.
 * One page-level stylesheet enlarges it without touching Intra's markup.
 */

const STYLE_ID = "ft-event-calendar-styles";

const CSS = `
/* Date column of an events-calendar card: Tue / 1 / December */
[class~="w-20"][class~="flex-shrink-0"][class~="flex-col"] {
  font-size: 0.875rem;
  /* Intra marks the column font-thin (100): the weekday and month read as
     hairlines next to the bold day. */
  font-weight: 600;
}
[class~="w-20"][class~="flex-shrink-0"][class~="flex-col"] > .text-sm {
  font-size: 0.875rem;
  font-weight: 600;
}
[class~="w-20"][class~="flex-shrink-0"][class~="flex-col"] > .text-lg {
  font-size: 1.65rem;
  line-height: 1.05;
  font-weight: 800;
}
`;

/** Injects the calendar tweaks once per page. */
export function initEventCalendarStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
}
