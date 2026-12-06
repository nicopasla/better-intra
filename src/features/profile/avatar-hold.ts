import { ensureDocumentStyle } from "../../utils/style.ts";
import { AVATAR_SELECTOR } from "./selectors.ts";

// Kept in its own module so the boot path can hide the Intra avatar without
// pulling the whole visuals bundle (fonts, badges, caches) into the entry.

// The avatar is hidden only while this class is on <html>: once the watcher
// stops, a re-mounted avatar must show the Intra picture instead of nothing.
export const AVATAR_PENDING_CLASS = "ft-avatar-pending";

export const holdAvatar = (): void => {
  document.documentElement.classList.add(AVATAR_PENDING_CLASS);
};

export const releaseAvatar = (): void => {
  document.documentElement.classList.remove(AVATAR_PENDING_CLASS);
};

const AVATAR_PENDING_STYLE_ID = "ft-avatar-pending-style";

export const injectAvatarPendingRule = (): void => {
  ensureDocumentStyle(
    AVATAR_PENDING_STYLE_ID,
    `html.${AVATAR_PENDING_CLASS} ${AVATAR_SELECTOR} { opacity: 0 !important; }`,
  );
};
