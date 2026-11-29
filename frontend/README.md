# Roommate Finder frontend

Next.js 16 App Router, React 19, TypeScript, Tailwind 3, Lucide.
The installed Next.js patch is 16.3.8. Fonts are self-hosted through Fontsource:
Plus Jakarta Sans, Manrope, Inter, and DM Serif Text, matching the retrieved Figma screens.

## Run locally

```sh
npm install
cp .env.local.example .env.local
npm run dev -- --hostname 127.0.0.1
```

The FastAPI backend should be running at `http://127.0.0.1:8000`.
`BACKEND_API_URL` is server-only. No secret keys belong in browser variables.

## Implemented from retrieved designs

- `/role-selection`: frame 1072:6474, keyboard-accessible role selection.
- `/signup?role=seeker|lister`: frame 1072:6496, registration and password confirmation.
- `/login`: frame 1072:6592, login and password visibility.
- `/reset-password?token=…`: set and confirm a new password using the emailed reset link; styled to match the existing auth screens.
- `/dashboard`: authenticated seeker dashboard, implemented from the supplied screenshot.
- `/create-profile`: seeker or lister onboarding selected from the signed-in account role.
- `/preview/room-card`: frame 1226:11520, reusable room card with explicit sample content.
- `/`: frame 143 landing page with live listings, authenticated roommate discovery,
  About, communities, how-it-works, safety, reviews empty state, planned pricing,
  FAQ, signup banner, and footer. No sample people, reviews, or user counts.

Colours, fonts, dimensions and spacing come from `../design-reference/`.
The saved Figma output is reference material, not application source. Its
short-lived asset URLs are not used in the application.

Brand logos and decorative photographs remain reserved per the owner's request.
Listing photographs now come from actual uploaded listing images when available.
`data-asset-slot` marks their slots. Add the brand logo to `LogoSlot` in
`components/auth-shell.tsx` (177.37 × 98), and pass an image URL to `RoomCard`
(408 × 256 photo area). Role icons still have reserved slots. The Google button
uses the original Google SVG from Figma, stored locally at `public/icons/google.svg`.
The card uses the original Figma location SVG; password controls use Lucide icons.
Common spelling mistakes in button/account copy were corrected.

The landing page uses original Figma SVG icons stored in `public/icons/landing/`.
Its logo, hero, and footer avatar slots remain reserved. `RoomCard` retains the
408 × 705 desktop layout and 408 × 256 image slot, colours, fonts, spacing, and
amenity chips from frame `1226:11520`. Long titles, locations, owner names, and
amenities are truncated on the card; View Details shows their full values.
Missing/broken photos leave the reserved image area blank.

`components/landing-data.ts` contains explanatory copy and the design's planned pricing.
Premium plans are clearly marked as coming soon; no billing integration is claimed.
No production landing cards, reviews, profile records, or user counts use sample data.
The separate `/preview/room-card` route is still an explicitly labelled design
preview; test fixtures and saved Figma references are not production data.

### Live public listings

The landing page requests `/api/listings`, which forwards only allowlisted query
parameters to FastAPI `GET /api/v1/listings/public`. This public feed does not
require login, returns only available/non-deleted listings from active,
non-deleted owners, and includes only the owner's display name. Existing private
listing APIs still require authentication. No migration is needed.

City, area (a case-insensitive substring of the listing address), property type,
and pagination are handled by the backend. All reads are uncached. The page
refreshes on focus and every 30 seconds while visible, so new listings appear
without rebuilding the frontend. An empty database displays an empty state;
network failures display a retry action, never sample cards.

Cards use the listing's actual title, address/city, monthly rent, creation date,
amenities, owner display name and primary uploaded image (then another image if
no primary image exists). Rent uses the existing backend minor-unit contract:
`30000000` kobo renders as `NGN300K/month`. View Details opens the selected
listing's actual description, location, full amenities and availability date.
Roommate cards use `/api/member/dashboard` for signed-in seekers, preserving backend
visibility and block rules. Signed-out visitors see a sign-in prompt; restricted
accounts see an account link. Roommate location searches use this same endpoint.
View Profile opens the returned public details; Message opens dashboard messaging.
No public profile endpoint was added and no private fields are exposed.

The 1440px design is adapted to smaller screens with stacked grids and a mobile
navigation menu. Desktop section styling follows the retrieved references;
the missing sections were reconstructed from the owner's supplied frame 143 image,
saved structure, and available detailed design references. The full screenshot is saved in
`../design-reference/landing-reference.png` for comparison, never rendered in the app.

## API integration and current boundaries

Registration, login, email verification and password reset call
FastAPI through an allowlisted same-origin Next.js route. Access/refresh tokens
are stored in HttpOnly cookies, never returned to client JavaScript. Cookies
are Secure in production. The frontend rejects cross-origin auth POSTs.

Registration now opens `/verify-email`, implemented from the supplied OTP screenshot.
It has six code boxes, automatic verification, paste/autofill support, resend,
and backend error messages. The brand logo remains a reserved space. A short-lived
HttpOnly cookie remembers the pending email across refreshes; OTPs are not stored.
Successful verification establishes the session and shows a confirmation with a
link to `/create-profile` for seekers who have not completed their profile, `/dashboard`
for completed seekers, `/create-profile` for listers, or home for other accounts. Visiting without a pending registration email redirects to signup.
`/forgot-password` requests the existing backend reset link. `/reset-password`
reads its token, validates the new password and confirmation, then sends
`token` and `new_password` to the backend. Missing, expired and used links offer
a fresh reset email. Success clears stale session cookies and links to login;
the backend revokes sessions. Reset pages use no-referrer and noindex metadata.
Seeker login opens `/dashboard` for completed profiles and `/create-profile` otherwise.
Google sign-in uses the same dashboard and profile routing for seekers and listers.
For signup, select the role and enter a date of birth first. Register the frontend
callback URL with Google and configure the credentials in the backend environment
as described in the backend README.
The backend rate limiter currently sees this Next.js server's IP for these
requests; deployment needs a trusted proxy/client-IP policy before production use.

### Profile and chat API preparation

`/api/member/[...path]` adds authenticated, same-origin transport for the seeker
profile and future chat screens. The browser sends its existing HttpOnly access cookie;
the server forwards only the access token as a Bearer header to FastAPI. It does
not forward the refresh cookie, client Authorization, or forwarded-IP headers.
All replies are `no-store`. Writes require a matching Origin; cross-site reads
are also rejected because fetching messages marks them read in FastAPI.

Supported paths (after `/api/member/`) are:

| Path | Methods |
| --- | --- |
| `users/me` | GET, PATCH |
| `users/me/complete-profile` | POST |
| `users/me/avatar` | POST (multipart PNG/JPG, up to 5 MB) |
| `chat/conversations` | GET, POST |
| `chat/conversations/:uuid` | GET |
| `chat/conversations/:uuid/settings` | PATCH |
| `chat/conversations/:uuid/messages` | GET, POST |
| `chat/conversations/:uuid/messages/:uuid` | PATCH, DELETE |
| `chat/conversations/:uuid/messages/:uuid/reactions` | POST |
| `chat/keys/me` | PUT |
| `chat/keys/:account-id` | GET |

Paths, methods, query parameters, and JSON field names are allowlisted. FastAPI
still validates field values and enforces conversation membership/ownership.
Malformed JSON returns 400, an expired/missing access session returns 401, and
upstream outages return 502 without exposing internal errors. Redirects are not
followed. Automatic session refresh and block/unblock transport
are not included in this preparation.

Chat transport accepts the backend's `encrypted_content` and `encryption_nonce`
contract. The Messages screen now encrypts/decrypts in the browser; see the
Dashboard Messages section for key storage and recovery limitations. Browser tests
use isolated fixtures and send no messages to real users.

The seeker profile now uses the supplied screenshot because Figma MCP remains
quota-limited. It loads the signed-in user's details, uploads an optional photo
through the existing storage endpoint, and saves personal details plus typed
`seeker_preferences`. Budgets are whole naira; bio is limited to 200 characters.
Lifestyle choices are optional and start unselected; only selected choices turn
blue. Unanswered choices remain unset in storage. Invalid required details show
a message beside Save & Continue and focus the affected input.
Birth date is returned only by self-profile endpoints. The authenticated seeker
feed shares matching preferences, age and profile details without contact information.
Apply backend migrations through `0007_dashboard_activity.py`.
Profile gender accepts only Male or Female in the form, API and database.
Migration 0006 clears any legacy unsupported gender and marks that profile
incomplete so its owner can choose again; existing Male/Female values are retained.
Save & Continue opens `/dashboard` after a successful save; Skip for now opens
the same dashboard without marking the profile complete.
Actual photo delivery requires the backend's S3 storage configuration; automated
tests mock storage delivery. When photo upload fails, form entries are retained
and an explicit Save without photo action lets the user complete their profile;
the UI never claims a failed photo was uploaded. Chat (`1325:9535`) still awaits its exact design.

On October 14, Figma returned the frame 143 screenshot and closing CTA context,
then its Starter MCP quota blocked the remaining detailed section reads. Exact
Figma spacing for About, communities, safety, and FAQ
still needs a comparison when access returns. These sections are implemented from
the supplied screenshot and saved measurements. Decorative photographs, logos,
and unavailable safety icons remain reserved. Room cards reuse frame `1226:11520`.
Reviews show an honest empty state until the review feature exists. Available
references and structure are saved under `../design-reference/landing-*`.
The repeated Verified ID / Verified Agent strips were removed at the owner's request.

Lister accounts use the dedicated green-and-white dashboard at `/dashboard`.

### Lister profile setup

`/create-profile` displays the supplied lister design for lister accounts. Login and
email confirmation lead there; existing listers can edit via `/create-profile?edit=1`.
Owner, agent, and manager choices, full name, phone number, property name, optional
CAC/RCN number, and the 500-character bio persist through `users/me/complete-profile`.
This requires migration `0012_lister_profile` (applied automatically by Compose).

The profile photo uses `users/me/avatar`; the optional property logo uses
`users/me/property-logo`. Both accept PNG/JPG up to 5 MB, preview selections, and use
the configured backend object storage. Failed uploads preserve form values and offer
an explicit “Save without pending uploads” action. Successfully uploaded files are
not uploaded again on retry. Backend tests mock storage; real delivery still depends
on working S3 credentials. The decorative watermark remains an asset slot.

Successful saves show a confirmation with an edit action and dashboard link.
Skip opens the lister dashboard without marking the profile complete. The seeker form and its dashboard destination remain unchanged.
Checks: `tests/lister-profile.spec.ts`, `tests/seeker-profile.spec.ts`,
`tests/member-route.test.cjs`, and backend `tests/test_lister_profile.py`.
Only the standalone design preview uses sample listing content.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
node --test tests/auth-route.test.cjs
node --test tests/member-route.test.cjs
node --test tests/listings-route.test.cjs
npx playwright test
```

Browser tests require the local frontend on port 3000 and Google Chrome at
`/usr/bin/google-chrome` (adjust `playwright.config.ts` on another machine).
API responses are mocked in browser tests; tests send no real email.

## Seeker dashboard

`/dashboard` uses the provided dashboard screenshot: navy sidebar, header, search,
roommate/room cards, activity and conditional profile-completion prompt. The desktop
grid has three columns and adapts to two/one; mobile navigation has a hamburger.
Logo and missing photo areas remain reserved. There are no sample profiles, rooms
or fabricated counts in the production dashboard.

The member proxy allowlists `GET dashboard`, `PUT/DELETE dashboard/saved/:kind/:id`,
`POST dashboard/searches` and `GET notifications`. Search supports city/area and
room/roommate results with pagination. Saved and Matches reuse the dashboard
layout; View Profile/Details opens the selected record. Roommate matches require
both the same sleep schedule and cleanliness preference. Results are refreshed
when entering a view or saving; use page refresh to fetch newly published records.
Recent searches (five distinct entries) and saved rooms/roommates persist per account
on the backend. Rent is monthly, in kobo; roommate budgets are whole naira.

Logout calls the backend through `/api/auth/logout` and clears HttpOnly cookies.
Messages opens `/dashboard/messages`, following the supplied chat reference.
The dashboard sidebar logo slot is in `components/seeker-dashboard.tsx`.

Validation: `tests/dashboard.spec.ts`, `tests/dashboard-transport.test.cjs` and
`tests/seeker-profile.spec.ts`. Test directories are ignored by the project's
requested `.gitignore` rules; include tests explicitly if committing them.

### Dashboard Browse

`/dashboard/browse` (also available from Browse in the sidebar) follows the supplied
Browse screenshot: inset lavender filters, Rooms/Roommates controls, and six cards
per page in each section. Missing images and the logo stay reserved.

Rooms supports city/area, monthly price range, property type, comma-separated
amenities (all must match), and availability now/by date. Roommates supports
location, overlapping monthly budget, sleep schedule, cleanliness and move-in
timeline. Room-specific filters do not hide the separate roommate section.
The selected category is shown first after applying filters. Backend errors show
a retry action; no matching records show an empty state. The filter form is
keyboard accessible and stacks on mobile; Log Out stays at the sidebar bottom.
Home searches still record recent city/area searches. Advanced Browse filters
are kept for the current view, not persisted in recent-search history.

Validation: `tests/dashboard-browse.spec.ts` and `../backend/tests/test_dashboard.py`.

### Dashboard Saved

`/dashboard/saved` shows the account's saved rooms and roommates in separate tabs,
with live counts, nine cards per page and the reference's three-column desktop grid.
The sort menu supports recently/oldest saved and ascending/descending monthly price
(or minimum monthly budget for roommates). Trash buttons remove bookmarks only;
failed requests keep cards visible and show an error. Removing the last item on a
page returns the nearest remaining page. Empty accounts show no sample records.
Logo and missing-photo spaces remain reserved, and Log Out stays at the bottom of
the responsive sidebar. Validation: `tests/dashboard-saved.spec.ts`.

### Dashboard Messages

`/dashboard/messages` shares the dashboard header/sidebar and implements the supplied
inbox/thread reference, with mobile list/thread navigation, All/Roommates/Listers
filters, unread dots, phone-verification badges, message dates, and send/read status.
Search matches names and decrypted previews on the current inbox page (20 conversations).
It does not search the full message history. Empty accounts show no sample people.
Open a roommate's View Profile dialog and choose Message to create/retrieve a DM.

Conversations and open threads refresh every five seconds. Earlier messages use
cursor pagination; previews do not mark a thread as read. Text sending preserves the
draft on failure; Enter sends and Shift+Enter adds a newline. Emoji insertion and
mute/pin settings work. Attachments remain visibly disabled because there is no
chat-upload endpoint. Logo/avatar spaces remain reserved when no image exists.

Browser encryption uses a versioned AES-256-GCM envelope, a fresh key/IV per message,
and RSA-OAEP/SHA-256 wrapping for both participants. Conversation/sender IDs are bound
as additional authenticated data. Non-exportable private CryptoKeys remain in
account-scoped IndexedDB; only public JWKs, ciphertext and IVs reach the API. Uses the
[Web Crypto key wrapping API](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/wrapKey).
HTTPS (or localhost), IndexedDB and Web Locks are required. Both people must first
open Messages in their browser to publish keys. A missing/different local key disables
sending and explains the problem; the app never silently replaces the server key.

**Limitations:** keys are tied to the original browser profile. Clearing site data
or changing devices prevents access to existing encrypted history. Backup/recovery,
key verification, forward secrecy and multi-device key distribution are not implemented;
this messaging protocol has not received an independent security review.
Tests: `tests/dashboard-messages.spec.ts`, `tests/member-route.test.cjs`, and
`../backend/tests/test_chat_api.py`. Test files remain ignored by the user's rules.


### Chat participant profile

Click a name/avatar in the conversation header to open
`/dashboard/messages/:conversationId/profile`. The reference layout uses real bio,
housing preferences, lifestyle, verification and activity data. Messages remains
selected in the sidebar, and Back/Message return to that conversation. Conversation
starters prefill the composer; the user must send explicitly. Save uses existing
roommate bookmarks; Report submits a validated, persistent report; Block/Unblock
controls messaging in both directions. Blocking and reporting have confirmation forms.

Budgets retain their actual monthly units; move-in timeframes use saved preferences.
There are no invented online, ID-verification or work-schedule claims. Unavailable
fields show an empty state. The save action is available for eligible seeker profiles;
lister bookmarks are not supported. Avatar/logo spaces remain reserved.
Checks: `tests/chat-profile.spec.ts`, `tests/member-route.test.cjs`, backend
`tests/test_chat_profile.py`. Run migration `0008_user_reports` before using reports.

### Your dashboard profile

`/dashboard/profile` shows the signed-in member’s saved details and account-specific
activity, using the supplied reference layout. Profile strength measures five equally
weighted sections: personal details, photo, housing preferences, lifestyle and bio.
Edit buttons reuse `/create-profile?edit=1` and return to the profile after saving.
The visibility switch persists to the backend and removes hidden profiles from
Browse, recommendations and saved-roommate results; existing conversations remain.
Settings open working notifications, active sessions/password reset, blocked users,
privacy controls and a local help FAQ. Account deletion requires typing `DELETE`,
soft-deletes the account, revokes sessions and clears authentication cookies. It does
not permanently erase retained records. Identity verification is not available yet;
the UI says so. The stored sleep schedule is displayed instead of inventing work style.
Run migration `0009_profile_visibility` before using this screen. Browser checks live
in `tests/dashboard-profile.spec.ts`; backend checks in `tests/test_dashboard_profile.py`.

### Notification preferences

Profile → Notifications opens `/dashboard/profile/notifications`. The ten accessible
switches load account preferences from `GET /api/member/notifications/preferences`;
Save preferences sends a complete `PUT` update. Failed saves retain the edited values,
and failed loads offer a retry without showing invented settings. The header bell
continues to open the notifications inbox. The reference colours, fonts and spacing
are reused, with the logo slot reserved and a stacked layout on small screens.
Checks: `tests/notification-preferences.spec.ts` and `tests/member-route.test.cjs`.

### Privacy settings

Profile → Privacy opens `/dashboard/profile/privacy`. Three exclusive audience choices
and six visibility switches follow the supplied reference, with keyboard controls,
mobile layout, persisted values and save/retry feedback. Save preferences calls
`/api/member/users/me/privacy`; the Profile Visibility switch stays synchronized.
Matching-only visibility uses the existing sleep-schedule and cleanliness match rule.
The backend redacts hidden details; cards and chat profiles tolerate missing fields
and timestamps. A private chat profile retains messaging, report and block controls.
Checks: `tests/privacy-preferences.spec.ts`, `tests/chat-profile.spec.ts` and proxy tests.

### Blocked users

Profile → Blocked Users opens `/dashboard/profile/blocked-users`. The page follows
the supplied reference with real names, photos and block dates from
`/api/member/users/me/blocked`; missing photos use an avatar placeholder.
Unblock calls `DELETE /api/member/chat/block/{user_id}` and removes the row after
success. Loading, retry, empty-list and failure states are included, along with
a mobile layout and the shared sticky dashboard header. No sample users are shown.
Checks: `tests/blocked-users.spec.ts` and `tests/dashboard-profile.spec.ts`.

### Account management

Profile → Account Management opens `/dashboard/profile/account-management` and shows
the signed-in email and saved preferred location. English and Nigerian Naira are the
current app defaults; these are read-only. Change email opens a form that sends separate
codes to the current and proposed addresses, then confirms both before updating the
displayed email. Failed confirmations leave the original email in place. The page
includes mobile layout, loading/retry and keyboard-accessible dialog controls.
Checks: `tests/account-management.spec.ts` and `tests/member-route.test.cjs`.

### Security settings

Profile → Security opens `/dashboard/profile/security`. Passwords are represented by
fixed mask characters; the backend never returns a password or hash. The last change
date is shown only when an audit event exists. Change password checks the current
password and the shared strength rules, with independent visibility buttons and a
confirmation input. On success the member proxy clears auth cookies and the dialog
links back to login. Forgot password remains available for email reset and Google users.

The page shows the five most recent recorded sign-ins and saves the security-alert
switch immediately, preserving other notification preferences. Failed saves retain
the previous switch state. Two-factor setup is explicitly unavailable until a future
2FA implementation. Checks: `tests/security-settings.spec.ts` and member proxy tests.

### Help and support

Profile → Help & Support and View Help Center both open
`/dashboard/profile/help-support`. Six keyboard-accessible help topics expand in place;
email and phone links use the contact details supplied in the design reference.
The page shares the dashboard header, navigation and mobile layout. Help content lives
in `components/help-support.tsx` and reflects the currently available app features.

### Login layout

`/login` uses equal-width desktop panels: a full-height decorative photo area on the
left and a centered form on the right, retaining its white rounded card and soft shadow.
At widths of 760px or less,
only the form is shown. Short screens scroll at page level.
The left panel displays `public/auth_img.jpg`, centered and cropped to cover the panel.
Replace that file or override `--login-background-image` on `.login-image-panel`
in `app/globals.css` to change the photo. Other authentication screens retain their current layout.

### Lister workspace

`/dashboard` chooses the seeker or lister workspace from the authenticated account.
Completed lister logins open the dashboard; incomplete accounts go to profile setup.
The lister layout follows the supplied white/green reference with a sticky header,
mobile navigation, portfolio totals, owned-listing table, inbox links and listing tip.
Search, property/status filters, sorting, selection, pause/publish, and create/edit
forms use authenticated `/listings` endpoints. Prices are entered in naira per month
and sent in kobo. Photos use existing listing images or reserved placeholders.
Settings and messaging retain the lister shell and reuse the existing account/chat controls.

Analytics currently shows lifetime listing views. The backend has no draft state,
per-listing inquiry association, or historical growth metrics; drafts are disabled
and unavailable inquiry counts show a dash. The fourth statistic is actual active
conversations, with private unread totals from `GET listings/workspace-summary`.
Conversation previews open the existing encrypted inbox rather than displaying ciphertext.
No example properties, people, or metrics are inserted into production.

Checks: `tests/lister-dashboard.spec.ts`, `tests/member-route.test.cjs`, and backend
`tests/test_lister_dashboard.py`. Use `PLAYWRIGHT_BASE_URL=http://localhost:3000`
with the development server so Next permits the browser's development origin.

### Adult registration

Both signup roles require a date of birth and show the 18+ requirement. The date
picker and submission validation use the same UTC birthday boundary as the API,
including leap years. The birthday is sent to `/api/auth/register`, stored on the
account, and prefilled during seeker profile creation. Profile date selection
also enforces 18+. Existing login flows do not ask for the birthday again.
Checks: `tests/registration-age.spec.ts`, `tests/age-validation.test.cjs`, and
backend `tests/test_registration_age.py`.

### Security dependency updates (October 2026)

Next.js and its ESLint configuration are pinned to 16.4.3. The lockfile includes
patched Sharp, Zod, and PostCSS selector parser dependencies. After pulling,
run `npm ci` and restart the development server, or rebuild the production app.
Use `npm audit` to check the installed dependency tree for known advisories.
