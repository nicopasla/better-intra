/**
 * Intra host detection. A content script lives on a single origin, so these are
 * resolved once at module load and shared by every feature instead of comparing
 * hostname strings all over the codebase.
 */
export const HOST = window.location.hostname;

export const IS_INTRA = HOST === "intra.42.fr" || HOST.endsWith(".intra.42.fr");

export const IS_PROFILE_V3 = HOST === "profile-v3.intra.42.fr";
export const IS_PROFILE_V2 = HOST === "profile.intra.42.fr";
export const IS_PROFILE = IS_PROFILE_V3 || IS_PROFILE_V2;

export const IS_PROJECTS = HOST === "projects.intra.42.fr";
export const IS_EVENTS = HOST === "events.intra.42.fr";
export const IS_SHOP = HOST === "shop.intra.42.fr";
export const IS_META = HOST === "meta.intra.42.fr";
