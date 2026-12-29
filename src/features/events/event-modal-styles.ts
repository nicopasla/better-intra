/**
 * Intra's event dialog (`.modal-content` with `.head .kind`, `h4`, `small`,
 * `aside.details`, `.notification-text`) ships almost unstyled: the title,
 * the date/kind metadata and the description all share the same weight.
 * Restyle it as a card that matches the rest of the extension.
 */

const STYLE_ID = "ft-event-modal-styles";

const CSS = `

/* Event detail meta items wherever Intra renders them (page or dialog). */
.event-meta-item {
  display: inline-flex !important;
  align-items: center !important;
  gap: 7px !important;
  margin: 0 !important;
  padding: 5px 12px !important;
  border: 1px solid color-mix(in srgb, CanvasText 20%, transparent) !important;
  border-radius: 9999px !important;
  background: transparent !important;
  color: CanvasText !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  letter-spacing: 0.01em;
  opacity: 1 !important;
  white-space: nowrap;
}
.event-meta-item > span:last-child {
  font-variant-numeric: tabular-nums;
}
.event-meta-item [class^="icon-"],
.event-meta-item [class*=" icon-"] {
  color: var(--theme-color, #00babc) !important;
  font-size: 1rem !important;
  line-height: 1 !important;
  opacity: 1 !important;
}
.event-difficulty > span:first-child {
  display: none !important;
}
.event-difficulty:has(> span:last-child:empty) {
  display: none !important;
}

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
  align-self: center;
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
  justify-content: center !important;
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
  border: 1px solid color-mix(in srgb, CanvasText 20%, transparent);
  border-radius: 999px;
  background: transparent;
  color: CanvasText;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.01em;
  opacity: 1;
}
.modal .modal-header .event-meta-item > span:last-child {
  font-variant-numeric: tabular-nums;
}
.modal .modal-header .event-meta-item [class^="icon-"],
.modal .modal-header .event-meta-item [class*=" icon-"] {
  color: var(--theme-color, #00babc);
  font-size: 1rem;
  line-height: 1;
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
  border-color: color-mix(in srgb, CanvasText 28%, transparent);
  background: transparent;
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
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin: 0;
  padding: 12px 20px 16px;
  border-top: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  border-radius: 0;
  background: transparent;
  color: CanvasText;
  text-align: left;
}
.modal .modal-footer .btn {
  margin: 0;
  padding: 7px 16px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.4;
}
/* Subscribed-event feedback shown in the footer. */
.modal .modal-footer .feedback-comment-item {
  flex: 1 1 100%;
  margin: 0;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
  color: CanvasText;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.5;
  text-align: left;
}
.modal .modal-footer .feedback-comment-body {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.modal .modal-footer .feedback-comment-body .feedback-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  padding: 3px 9px;
  border: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, Canvas 92%, CanvasText 8%);
  color: CanvasText;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.4;
}
.modal .modal-footer .feedback-comment-body .feedback-item .text-success {
  color: var(--success-color, #5cb85c) !important;
}
.modal .modal-footer .feedback-comment-body .feedback-item .text-danger {
  color: var(--fail-color, #d8636f) !important;
}
.modal .modal-footer .btn-warning,
.modal .modal-footer .btn.disabled {
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent);
  color: color-mix(in srgb, CanvasText 60%, transparent);
  opacity: 1;
  box-shadow: none;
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

/* The v2 event page wraps the card in Intra's generic panel; strip that
   outer background so only the dialog card is visible. */
.container-item.event-modal {
  background: transparent !important;
  background-color: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}

/* v2 event details page/modal: same card language. */
section.modal-content.modal-dialog {
  display: flex !important;
  flex-direction: column !important;
  width: min(680px, calc(100vw - 32px)) !important;
  max-width: 680px !important;
  margin: 20px auto !important;
  padding: 0 !important;
  overflow: hidden !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 16px !important;
  background: Canvas !important;
  color: CanvasText !important;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35) !important;
}
section.modal-content.modal-dialog > header {
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 10px !important;
  margin: 0 !important;
  padding: 18px 20px 14px !important;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  background: color-mix(in srgb, CanvasText 4%, Canvas) !important;
  background-image: none !important;
}
section.modal-content.modal-dialog > header .head {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
  min-width: 0 !important;
}
section.modal-content.modal-dialog > header .head .kind {
  align-self: center !important;
  padding: 2px 10px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 999px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.68rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  line-height: 1.6 !important;
  text-transform: uppercase !important;
}
section.modal-content.modal-dialog > header .head h4 {
  margin: 0 !important;
  color: CanvasText !important;
  font-size: 1.2rem !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  overflow-wrap: anywhere !important;
}
section.modal-content.modal-dialog > header .head small {
  color: CanvasText !important;
  font-size: 0.82rem !important;
  font-weight: 500 !important;
  line-height: 1.4 !important;
  opacity: 0.65 !important;
}
section.modal-content.modal-dialog > header aside.details {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 0 !important;
}
section.modal-content.modal-dialog .event-meta-item {
  display: inline-flex !important;
  align-items: center !important;
  gap: 7px !important;
  margin: 0 !important;
  padding: 5px 12px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 20%, transparent) !important;
  border-radius: 999px !important;
  background: transparent !important;
  color: CanvasText !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  opacity: 1 !important;
}
/* Intra paints event-category blocks (and their meta items) with
   var(--event-dark-meet) from a rule scoped under the event container;
   outrank it so no category fill remains behind the badges. */
.container-item.event-modal
  section.modal-content.modal-dialog
  > header
  .head[data-event-category],
.container-item.event-modal
  section.modal-content.modal-dialog
  > header
  aside.details[data-event-category],
.container-item.event-modal
  section.modal-content.modal-dialog
  > header
  aside.details
  .event-meta-item[class],
.container-item.event-modal
  section.modal-content.modal-dialog
  > header
  aside.details[data-event-category]
  .event-meta-item {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
}
section.modal-content.modal-dialog .event-meta-item [class^="icon-"],
section.modal-content.modal-dialog .event-meta-item [class*=" icon-"] {
  color: var(--theme-color, #00babc) !important;
  font-size: 1rem !important;
  line-height: 1 !important;
  opacity: 1 !important;
}
section.modal-content.modal-dialog
  .event-meta-item.event-difficulty
  > span:first-child {
  display: none !important;
}
section.modal-content.modal-dialog
  .event-meta-item.event-difficulty:has(> span:last-child:empty) {
  display: none !important;
}
section.modal-content.modal-dialog .modal-body {
  padding: 16px 20px !important;
  color: CanvasText !important;
  font-size: 0.92rem !important;
  line-height: 1.65 !important;
}
section.modal-content.modal-dialog .modal-body .notification-text {
  margin: 0 !important;
}
section.modal-content.modal-dialog .modal-body p {
  margin: 0 0 10px !important;
  color: CanvasText !important;
}
section.modal-content.modal-dialog .modal-body ul {
  margin: 0 0 10px !important;
  padding-left: 1.25rem !important;
}
section.modal-content.modal-dialog .modal-body a {
  color: var(--theme-color, #00babc) !important;
  text-decoration: underline !important;
  text-underline-offset: 2px;
}
section.modal-content.modal-dialog .modal-body .event-themes:empty {
  display: none !important;
}
section.modal-content.modal-dialog .modal-footer {
  display: flex !important;
  flex-wrap: wrap !important;
  justify-content: flex-end !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 12px 20px 16px !important;
  border-top: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: CanvasText !important;
  text-align: left !important;
}
section.modal-content.modal-dialog .modal-footer .btn {
  margin: 0 !important;
  padding: 7px 16px !important;
  border-radius: 10px !important;
  font-size: 0.85rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  text-transform: none !important;
  box-shadow: none !important;
}
/* Subscribed-event feedback shown in the footer. */
section.modal-content.modal-dialog .modal-footer .feedback-comment-item {
  flex: 1 1 100% !important;
  margin: 0 !important;
  padding: 10px 12px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 12px !important;
  background: color-mix(in srgb, CanvasText 4%, transparent) !important;
  color: CanvasText !important;
  font-size: 0.85rem !important;
  font-weight: 500 !important;
  line-height: 1.5 !important;
  text-align: left !important;
}
section.modal-content.modal-dialog .modal-footer .feedback-comment-body {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  gap: 6px !important;
  margin-top: 8px !important;
}
section.modal-content.modal-dialog
  .modal-footer
  .feedback-comment-body
  .feedback-item {
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  margin: 0 !important;
  padding: 3px 9px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 999px !important;
  background: color-mix(in srgb, Canvas 92%, CanvasText 8%) !important;
  color: CanvasText !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
}
section.modal-content.modal-dialog
  .modal-footer
  .feedback-comment-body
  .feedback-item
  .text-success {
  color: var(--success-color, #5cb85c) !important;
}
section.modal-content.modal-dialog
  .modal-footer
  .feedback-comment-body
  .feedback-item
  .text-danger {
  color: var(--fail-color, #d8636f) !important;
}
section.modal-content.modal-dialog .modal-footer .btn-warning,
section.modal-content.modal-dialog .modal-footer .btn.disabled {
  border: 1px solid
    color-mix(in srgb, CanvasText 14%, transparent) !important;
  background: color-mix(in srgb, CanvasText 6%, transparent) !important;
  color: color-mix(in srgb, CanvasText 60%, transparent) !important;
  opacity: 1 !important;
  box-shadow: none !important;
}
section.modal-content.modal-dialog .modal-footer .btn-primary {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}
section.modal-content.modal-dialog .modal-footer .btn-default {
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent) !important;
  background: transparent !important;
  color: CanvasText !important;
}
section.modal-content.modal-dialog .modal-footer .btn-default:hover {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
@media (max-width: 640px) {
  section.modal-content.modal-dialog > header {
    padding: 14px 14px 12px !important;
  }
  section.modal-content.modal-dialog .modal-body {
    padding: 14px !important;
  }
  section.modal-content.modal-dialog .modal-footer {
    padding: 12px 14px 14px !important;
  }
}


/* Bare event dialog markup: <header><div class="head">…</div><aside class="details">…</aside><aside class="warning">…</aside></header><article class="modal-body"><footer class="modal-footer">. */
.modal-content:has(> header .head),
.modal-dialog:has(> header .head) {
  padding: 0 !important;
  overflow: hidden !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 16px !important;
  background: Canvas !important;
  color: CanvasText !important;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35) !important;
}

.modal-content > header:has(.head),
.modal-dialog > header:has(.head) {
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 10px !important;
  margin: 0 !important;
  padding: 18px 20px 14px !important;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  background: color-mix(in srgb, CanvasText 4%, Canvas) !important;
  text-align: center;
}

.modal-content > header .head,
.modal-dialog > header .head {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 6px !important;
  min-width: 0 !important;
}

.modal-content > header .head .kind,
.modal-dialog > header .head .kind {
  align-self: center !important;
  padding: 2px 10px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 9999px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.68rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  line-height: 1.6 !important;
  text-transform: uppercase !important;
}

.modal-content > header .head h4,
.modal-dialog > header .head h4 {
  margin: 0 !important;
  color: CanvasText !important;
  font-size: 1.2rem !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  overflow-wrap: anywhere;
}

.modal-content > header .head small,
.modal-dialog > header .head small {
  color: CanvasText !important;
  font-size: 0.82rem !important;
  font-weight: 500 !important;
  line-height: 1.4 !important;
  opacity: 0.65 !important;
}

.modal-content > header aside.details,
.modal-dialog > header aside.details {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 0 !important;
}

.modal-content > header aside.warning,
.modal-dialog > header aside.warning {
  display: block !important;
  margin: 0 !important;
  padding: 8px 12px !important;
  border: 1px solid color-mix(in srgb, #f59e0b 45%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, #f59e0b 12%, transparent) !important;
  color: #f59e0b !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  text-align: center;
}

.modal-content > article.modal-body,
.modal-dialog > article.modal-body {
  margin: 0 !important;
  padding: 16px 20px !important;
  color: CanvasText !important;
  font-size: 0.92rem !important;
  line-height: 1.65 !important;
}

.modal-content > article.modal-body .notification-text,
.modal-dialog > article.modal-body .notification-text {
  margin: 0 !important;
}

.modal-content > article.modal-body .notification-text p,
.modal-dialog > article.modal-body .notification-text p {
  margin: 0 0 10px !important;
}

.modal-content > article.modal-body .event-themes:empty,
.modal-dialog > article.modal-body .event-themes:empty {
  display: none !important;
}

.modal-content > footer.modal-footer,
.modal-dialog > footer.modal-footer {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 12px 20px 16px !important;
  border-top: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: CanvasText !important;
  text-align: left !important;
}

.modal-content > footer.modal-footer .btn,
.modal-dialog > footer.modal-footer .btn {
  margin: 0 !important;
  padding: 7px 16px !important;
  border-radius: 10px !important;
  font-size: 0.85rem !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  text-transform: none !important;
  box-shadow: none !important;
}

.modal-content > footer.modal-footer .btn-default,
.modal-dialog > footer.modal-footer .btn-default {
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent) !important;
  background: transparent !important;
  color: CanvasText !important;
}

.modal-content > footer.modal-footer .btn-default:hover,
.modal-dialog > footer.modal-footer .btn-default:hover {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}

.modal-content > footer.modal-footer .btn-primary,
.modal-dialog > footer.modal-footer .btn-primary {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}

`;

/** Injects the event dialog styling once per document. */
export function initEventModalStyles(): void {
  const existing = document.getElementById(STYLE_ID);
  if (existing) {
    existing.textContent = CSS;
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
}
