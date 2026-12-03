/**
 * Intra's event dialog (`.modal-content` with `.head .kind`, `h4`, `small`,
 * `aside.details`, `.notification-text`) ships almost unstyled: the title,
 * the date/kind metadata and the description all share the same weight.
 * Restyle it as a card that matches the rest of the extension.
 */

const STYLE_ID = "ft-event-modal-styles";

const CSS = `
/* Event dialog container. */
.modal .modal-content {
  padding: 0;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 16px;
  background: Canvas;
  color: CanvasText;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

/* Header: kind chip, title, date, then the meta chips. */
.modal .modal-header {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  margin: 0;
  padding: 18px 20px 14px;
  border-bottom: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  background: color-mix(in srgb, CanvasText 4%, Canvas);
}
.modal .modal-header .head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.modal .modal-header .head .kind {
  align-self: flex-start;
  padding: 2px 10px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent);
  border-radius: 999px;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  );
  color: var(--theme-color, #00babc);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.6;
  text-transform: uppercase;
}
.modal .modal-header .head h4 {
  margin: 0;
  color: CanvasText;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.modal .modal-header .head small {
  color: CanvasText;
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.4;
  opacity: 0.65;
}
/* Intra spreads the chips with justify-content: space-around. */
.modal .modal-header aside.details {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start !important;
  gap: 8px;
  margin: 0;
  padding: 0;
}
.modal .modal-header .event-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 !important;
  padding: 5px 12px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, CanvasText 7%, transparent);
  color: CanvasText;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.01em;
  opacity: 0.9;
}
.modal .modal-header .event-meta-item > span:last-child {
  font-variant-numeric: tabular-nums;
}
.modal .modal-header .event-meta-item [class^="icon-"],
.modal .modal-header .event-meta-item [class*=" icon-"] {
  color: var(--theme-color, #00babc);
  font-size: 0.74rem;
  opacity: 1;
}
/* The difficulty chip ships as a lone "⇧" glyph plus an empty value span. */
.modal .modal-header .event-difficulty > span:first-child {
  display: none;
}
.modal .modal-header .event-meta-item.event-difficulty:has(
    > span:last-child:empty
  ) {
  display: none;
}
.modal .modal-header .event-meta-item:hover {
  border-color: color-mix(in srgb, CanvasText 22%, transparent);
  background: color-mix(in srgb, CanvasText 11%, transparent);
}

/* Body: readable markdown without the default Intra spacing. */
.modal .modal-body {
  padding: 16px 20px;
  color: CanvasText;
  font-size: 0.92rem;
  line-height: 1.65;
}
.modal .modal-body .notification-text {
  margin: 0;
}
.modal .modal-body .notification-text > :first-child {
  margin-top: 0;
}
.modal .modal-body .notification-text > :last-child {
  margin-bottom: 0;
}
.modal .modal-body .notification-text p {
  margin: 0 0 10px;
}
.modal .modal-body .notification-text strong {
  font-weight: 700;
}
.modal .modal-body .notification-text a {
  color: var(--theme-color, #00babc);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.modal .modal-body .notification-text img {
  max-width: 100%;
  height: auto;
  border-radius: 10px;
}
.modal .modal-body .event-themes:empty {
  display: none;
}

/* Footer: quiet close button, accent when a primary action exists. */
.modal .modal-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin: 0;
  padding: 12px 20px 16px;
  border-top: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
}
.modal .modal-footer .btn {
  margin: 0;
  padding: 7px 16px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.4;
}
.modal .modal-footer .btn-default {
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: transparent;
  color: CanvasText;
}
.modal .modal-footer .btn-default:hover,
.modal .modal-footer .btn-default:focus {
  background: color-mix(in srgb, CanvasText 10%, transparent);
  color: CanvasText;
}
.modal .modal-footer .btn-primary {
  border-color: transparent;
  background: var(--theme-color, #00babc);
  color: #fff;
}

@media (max-width: 640px) {
  .modal .modal-header {
    padding: 14px 14px 12px;
  }
  .modal .modal-body {
    padding: 14px;
  }
  .modal .modal-footer {
    padding: 12px 14px 14px;
  }
}
`;

/** Injects the event dialog styling once per document. */
export function initEventModalStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
}
