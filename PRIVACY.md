# Privacy Policy for Better Intra

*Last updated: January 2027*

Better Intra is an unofficial, open-source extension for 42 Intra (and the
companion mobile web app at `mobile.betterintra.com`). This policy describes
what is stored on your device and on the Better Intra Cloudflare Worker
(`api.betterintra.com`) when you use optional connected features.

**Short version:** Better Intra does not sell your data and uses no
advertising or third-party analytics/tracking. Most features work locally
without an account. Connecting your 42 account is optional and unlocks cloud
features that require storing the data described below on our Cloudflare
Worker. Some data you choose to publish (profile visuals, themes, cluster seat
reports) is visible to other Better Intra users.

## Data stored on your device

The extension stores data in `chrome.storage.local` (and some page-origin
`localStorage`) on your browser:

- **Settings** — logtime goals/colours, themes, fonts, profile visuals and
  visual URL history, shortcuts, feature toggles, friend logins, calendar sync
  token/event hash, cached UI preferences and similar configuration.
- **Connection credentials** — after 42 sign-in, a random session token
  (`CLOUD_TOKEN`) and your 42 login (`CLOUD_LOGIN`) are stored locally. Your 42
  OAuth access/refresh tokens are **not** stored in the browser; they are kept
  encrypted on the Worker. The OAuth callback briefly carries the session token
  and login in the URL query string, which the extension immediately removes
  from the address bar.
- **Local caches** — cached friend data, cached visuals of other users keyed by
  login hash, students directory pages, changelog, announcement, beta-feature
  cache, cluster map/config data, and short-lived state flags (welcome/tour,
  pending restore, etc.).
- **Page data** — Better Intra reads data from 42 Intra pages you visit
  (`*.intra.42.fr`) to render its features (logtime, profile, events, clusters,
  projects, etc.). Logtime data is read from the Intra page itself. When cloud
  sync is connected, daily logtime history is also synced to the Worker for the
  full-history feature (see below).

You can clear local extension data at any time with **Reset all data** in the
Settings Hub or by uninstalling the extension.

## When you connect your 42 account (optional cloud features)

Connecting uses OAuth via the Worker at `api.betterintra.com`, backed by
Cloudflare KV, D1, R2 and Analytics Engine. The Worker stores:

### Account, sessions and OAuth

- A **login hash** — unsalted SHA-256 of your lowercased 42 login. It is a
  pseudonymous identifier (42 logins are public and guessable, so this hash is
  not anonymisation). No raw 42 login is stored as your account identifier.
- Your 42 user ID, primary campus ID/name, pool month/year, and country
  detected from Cloudflare's IP geolocation at login.
- Your **42 OAuth access and refresh tokens**, encrypted at rest (AES-GCM with a
  server-side secret), so the Worker can call the 42 API on your behalf and
  refresh them.
- **Session data** — random session tokens, device label derived from your
  browser User-Agent, optional device name, country from Cloudflare's edge, and
  created/last-used timestamps. Up to 20 sessions per account are kept; session
  activity timestamps are stored separately for up to 90 days.

### Synced settings

- Your synced extension settings blob, which includes profile visual URLs and
  URL history, theme presets and custom themes, colours, shortcuts, feature
  toggles, friend logins (`FRIENDS_LIST`), calendar sync token/hash and other
  settings listed in `CLOUD_SYNC_KEYS`.
- The **last 5 settings snapshots** for the restore/history feature.

### Public profile data and uploads

- Profile visuals (avatar, banner and background URLs, colours, decoration,
  badge/username-badge styling, theme preset) and public logtime colours/emoji
  are served to other Better Intra users viewing your profile (public visuals
  endpoint keyed by your login hash).
- A **login → custom avatar URL** mapping is kept so other users see your custom
  avatar in profiles, friends and the cluster map.
- **Uploaded images** (profile visuals) are stored in Cloudflare R2 under
  random UUID URLs and served publicly at `/api/v1/public/images/<uuid>`. Anyone
  with the URL can access them. Uploads are not automatically removed by the
  "Wipe all data" button.

### Friends

- Friend logins are part of your synced settings and are sent to the Worker to
  fetch their 42 data.
- The Worker caches friends' 42 profile data (login, display name, avatar, level,
  grade, wallet, correction points, pool) and seat/location data in D1, last-seen
  online timestamps (encrypted) in `online_cache`, and a shared 42 user-ID map in
  KV. This cache can include people who do not use Better Intra.

### Cloud-enabled features

Depending on which features you use, the Worker stores:

- **Evaluation tracking** — evaluation ID, project ID, begin time, state
  (booked/revealed), corrector/corrected logins involved in your evaluations,
  notification timestamps, plus whether eval tracking is enabled and when it was
  last checked. The external cron checks the 42 API on your behalf using your
  encrypted token.
- **Push notifications** — if enabled: Web Push endpoint, `p256dh` and `auth`
  keys, truncated User-Agent, timezone, added timestamp, and notification
  dedupe records (kept 7 days). Notifications are delivered through your
  browser's push service (Apple/Google/Mozilla). Payloads contain the
  evaluation or event details needed to render the notification
  (including project names and, for evaluations, corrector/corrected logins).
- **Calendar sync** — the generated `.ics` calendar body (event names, times,
  locations, links) is stored in D1; a random calendar token maps to your login
  hash in KV so the ICS URL works. The ICS URL acts as a secret capability.
- **Logtime history** — your daily logged-hours history is stored encrypted in
  D1 per login hash to power the full-history calendar.
- **Marks, roulette and correction stats** — outstanding-project flags
  (`scale_team_id`, `projects_user_id`), Thursday Roulette correction-point
  history, and encrypted cached profile/evaluation statistics.
- **Subjects** — reported subject PDF metadata (project slug, name, URL,
  modified date) and, while you have a push subscription, the list of your
  ongoing project slugs/names (stored for subject-update pushes; that feature is
  currently disabled).
- **Students directory (Belgium only)** — cached public 42 student-directory
  data (logins, display names, avatars, pool/entry dates, level, wallet,
  correction points, status) stored encrypted in D1.
- **Cluster seat reports (Belgium only)** — seats/components reported as working
  or broken, status history, timestamps, confirmation counts, and the 42 login
  of the reporting account. Public cluster map feeds expose the report details
  but never the reporter login. Temporary rate-limit/lock keys live in KV.
- **Community themes** — theme name, author login, login hash of the author,
  mode, colour palette, like count and hidden flag. Theme likes only increment
  the stored count; the server does not keep a list of who liked a theme.
- **Beta features / admin data** — beta-feature access rows (login, feature,
  admin note, added-by), admin audit log entries (admin actor, action, target,
  detail), admin-curated custom badges (badge metadata and owner logins), and
  admin-managed birthdays (login, month/day only — no year). The admin site is
  protected by Cloudflare Access.
- **Caches** — cached cluster occupancy snapshots (including online logins,
  avatars and seats), cursus/project metadata, campus geocoding, public transit
  (STIB) data, announcements, and cluster map SVGs. Public aggregate stats
  (user counts by country/campus and signup history) are derived from the users
  table without exposing logins or hashes.

### OAuth flow

When you sign in, the Worker redirects to 42, receives the OAuth callback,
fetches your basic 42 identity, stores the encrypted 42 tokens, and redirects
back to Intra with a random session token and your login. The session token is
sent as a Bearer token on private Worker requests.

## Operational logs and metrics

- **Cloudflare Workers logs** are enabled for the Worker (persisted invocation
  logs). Cloudflare records technical request metadata such as IP address,
  User-Agent, URL/path, timestamp, status and timing, and Worker console output.
  Worker console messages include truncated login hashes (usually the first 6–8
  characters), counts and errors — never full logins or OAuth tokens. Logs are
  retained according to Cloudflare's Workers Logs retention setting.
- **Analytics Engine** (`better_intra_42_api`) stores operational metrics for
  42 API quota and debugging: per-request route templates (IDs/logins/tokens
  stripped), HTTP method, cache state, status and duration; per-42-API-call call
  site label, outcome, user/app scope, first 8 characters of the login hash for
  user-scoped calls, retry flag, status, timing and remaining rate limits; and
  cache lookup outcomes. It does not store raw logins, tokens, IPs or full paths.
  Cloudflare retains Analytics Engine data for its standard retention period
  (currently 90 days).

These logs and metrics are used only to operate, debug, secure and rate-limit
the service. They are not used for advertising or user tracking.

## What is public or visible to other users

- Synced profile visuals and public logtime appearance (via login hash), your
  custom avatar, and your public theme preset.
- Themes you publish to the community gallery (name, author login, colours,
  like count).
- Public aggregate community stats and public cluster maps / seat reports
  (without reporter logins).
- Custom badges and birthday easter eggs (month/day only) when set by admins.
- Uploaded images at their UUID URLs, and any ICS calendar at its secret URL.

## Third parties and external requests

- **42** (`*.intra.42.fr`, `api.intra.42.fr`, `intrapy.intra.42.fr`,
  `cdn.intra.42.fr`) — Better Intra runs on 42 pages and the Worker calls the 42
  API with your OAuth token for the features you use. 42's own privacy policy
  applies to 42.
- **Cloudflare** — hosting and storage for the Worker (`api.betterintra.com`),
  KV, D1, R2, Analytics Engine, logs, and Cloudflare Access for the admin site.
- **Browser push services** (Apple, Google, Mozilla, etc.) — deliver Web Push
  messages to your registered endpoint.
- **GitHub / jsDelivr** — the extension and Worker fetch repository data
  (changelog, campus config, 42 School Badges artwork, announcements/data) from
  GitHub (`api.github.com`, `raw.githubusercontent.com`) and jsDelivr. Like any
  web request, these reveal your IP address to those services; no account data
  is included.
- **Google Fonts** (`fonts.googleapis.com` / `fonts.gstatic.com`) — load the
  selectable font stylesheets/files.
- **DuckDuckGo icons** (`icons.duckduckgo.com`) — fetch favicons for shortcut
  links; the shortcut's hostname is sent to DuckDuckGo.
- **MobilityTwin.Brussels / Open-Meteo / TheCatAPI** — the Worker proxies STIB
  transit data from MobilityTwin.Brussels and geocodes campus names with
  Open-Meteo; mock/tour preview images may load from TheCatAPI. No account data
  is sent to these services; requests reveal the Worker/server IP.

Better Intra does not sell, rent or transfer your data to advertisers, and uses
no third-party analytics, tracking pixels or ad networks.

## Data retention and deletion

- **Local data** — cleared by uninstalling the extension or using **Reset all
  data** in the Settings Hub.
- **Cloud session data** — signing out removes only the current session; your
  stored data remains for your other devices.
- **"Wipe all data"** (Account panel) deletes your main KV account blob
  (settings, history, encrypted 42 tokens, push subscriptions, sessions),
  session-activity record, and custom-avatar mapping, and signs the browser out.
  It does **not** currently erase every feature-specific D1 row (for example
  evaluation state, calendar ICS, logtime history, outstanding/roulette caches,
  friend/online caches, students/profile caches, community themes, seat reports,
  beta/admin rows) or R2 uploaded images. To request full erasure of those,
  open an issue at the contact link below.
- **Ephemeral data** — OAuth auth codes expire after 2 minutes, rate-limit
  counters after 1 hour, notification dedupe records after 7 days, session
  activity after 90 days, and caches are overwritten/refreshed as features are
  used.
- **Logs and metrics** — retained per Cloudflare's retention settings; Analytics
  Engine currently retains data for 90 days.

## Security

OAuth tokens are encrypted at rest (AES-GCM) on the Worker, and private routes
require your session bearer token. Data is transmitted over HTTPS. No method of
transmission or storage is completely secure, and the login hash is an
unsalted SHA-256 of a public-ish login, so treat it as pseudonymous rather than
anonymous.

## Permissions

- `storage` — save settings and local caches.
- Host access to `https://*.intra.42.fr/*` — inject the content script and
  interact with 42 Intra pages.
- Host access to `https://api.betterintra.com/*` — communicate with the
  Better Intra Worker for optional cloud features.
- The extension does not request `activeTab`, `tabs`, browsing history or
  permissions for unrelated sites, and is disabled in incognito windows.
- Some features load public assets from GitHub, jsDelivr, Google Fonts,
  DuckDuckGo and similar hosts as listed above.

The companion PWA at `mobile.betterintra.com` uses the same Worker and account
data and is covered by this policy.

## Changes to This Policy

If this policy changes, this file and its "Last updated" date will be updated
with the extension release.

## Contact

For questions or data-deletion requests, open an issue at:
https://github.com/nicopasla/better-intra/issues
