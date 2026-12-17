# Present – Copilot Instructions

Private, map-based PWA for a long-distance couple: exactly two users, one on iOS (Safari, Add to Home Screen) and one on Android (Chrome, Add to Home Screen). The map is the main screen, not a chat feed.

## Hard constraints

- $0 recurring cost: free tiers only, no App Store, no Apple Developer Program, no native wrappers.
- Exactly two pre-created users. Signups stay disabled. Never add registration, invite, or multi-tenant features.
- Every feature must work on both iOS Safari (installed PWA, 16.4+) and Android Chrome. If an API is missing on one platform, feature-detect and degrade; never crash.
- Build milestone by milestone (see bottom). Do not implement later-milestone features early.

## Tech stack (locked – do not substitute)

| Concern | Choice |
|---|---|
| App | Vite + React + TypeScript (strict), single-page app, no SSR |
| Routing | React Router |
| PWA | `vite-plugin-pwa` with `injectManifest` strategy; service worker in `src/sw.ts` |
| Styling | Tailwind CSS |
| Server state | TanStack Query; local UI state with React state/context |
| Map | MapLibre GL JS, OpenFreeMap vector tiles, custom style JSON |
| Backend | Supabase: Postgres + RLS, Realtime, private Storage, Edge Functions (Deno) |
| Push | Web Push (VAPID) sent from an Edge Function using `jsr:@negrel/webpush` |
| Chess | `chess.js` for rules, turn enforcement in Postgres |
| Hosting | Cloudflare Pages (static build) |
| Tooling | npm, ESLint, Prettier, Vitest |

Do not add Next.js, Firebase, Mapbox, Google Maps, PostGIS, Redux, CSS-in-JS, or an i18n library. Ask before adding any other dependency.

## Folder structure

```
public/                  icons, apple-touch-icon, static assets
src/
  main.tsx
  sw.ts                  service worker: precache + push + notificationclick
  app/                   App shell, router, providers, layout
  features/
    auth/                login, session guard
    map/                 MapLibre setup, style JSON, layers, markers
    homes/               home base scenes, statuses, fridge notes
    pings/               "Thinking of You" pings and animations
    pins/                scrapbook pins, media capture, comments, reactions
    landmarks/           fictional locations, shared scene framework
    chess/               Chess Arena
    capsules/            Time Capsule Island
    push/                subscription management, permission UI
  components/            shared presentational UI
  lib/                   supabase client, query client, platform, geo, media helpers
  assets/art/            illustrations + index.ts registry keyed by art_key
  types/database.ts      generated Supabase types – never edit by hand
supabase/
  migrations/            all schema, RLS, functions, triggers
  functions/send-push/   Web Push Edge Function
  seed.sql
```

Each feature folder contains `api.ts` (Supabase calls), `hooks.ts` (TanStack Query hooks + query keys), and components. Features import from `lib/` and `components/`, not from each other's internals.

## PWA and iOS rules

- Manifest uses `display: standalone`. `index.html` includes `apple-touch-icon` and `viewport-fit=cover`. Layout respects `env(safe-area-inset-*)` and uses `dvh`, never `vh`.
- iOS has no `beforeinstallprompt`. When not running standalone, show the install onboarding screen instead of the app.
- Form controls use a font size of at least 16px to prevent iOS zoom.
- Auth is email + password only. No magic links, OAuth, or any redirect-based flow (the installed iOS app does not share storage with Safari).
- The service worker precaches the app shell only. Never cache Supabase API, auth, or signed-URL responses.
- Push:
  - Request permission only inside a tap handler and only when running standalone.
  - Subscribe with `userVisibleOnly: true`. Every `push` event must call `showNotification`; no silent pushes.
  - On every app launch, read `pushManager.getSubscription()` and upsert it to `push_subscriptions`; resubscribe if it is gone.
  - Payload shape: `{ title, body, url, tag }`. `notificationclick` focuses an existing window or opens `url`.
  - No notification action buttons or images that the feature depends on.
- Realtime: sockets die when iOS backgrounds the app. On `visibilitychange` to visible, invalidate queries and re-establish channels. Never assume an event was received.
- Do not depend on Background Sync, Periodic Sync, Vibration, or background geolocation. Use them only behind feature detection as enhancements.
- Platform checks live in `src/lib/platform.ts` and use feature detection, not user-agent sniffing (the install hint is the only exception).

## Location and media rules

- Location is read only with one-shot `getCurrentPosition` in response to a tap when dropping a pin. No `watchPosition`, no live tracking. Always allow dragging the pin to correct it, and handle permission denial with manual placement.
- Do not rely on EXIF GPS data.
- Voice notes: `MediaRecorder` started from a tap. Pick the format with `MediaRecorder.isTypeSupported`, trying `audio/mp4` first, then `audio/webm;codecs=opus`. Maximum 3 minutes.
- Photos and video: native file input (`<input type="file" accept="...">`); omit `capture` so the phone offers both camera and library. No in-app video recording.
- Photos are resized with `resizePhoto()` in `src/lib/media.ts` and stored in the private `fridge-photos` bucket under `<user_id>/<uuid>.jpg`; display them through signed URLs. Taking a photo note down deletes its file.
- Photos are resized client-side (long edge max 2048px, JPEG) before upload. Video is rejected above 30 seconds or 50 MB.
- Always store `mime_type`, `size_bytes`, and duration/dimensions in `pin_media`, and play back using the stored type.
- Uploads retry in the foreground; show clear pending/failed state.

## Supabase rules

- Schema changes only through SQL files in `supabase/migrations/`. Never rely on dashboard edits. Regenerate `src/types/database.ts` after every migration.
- Apply migrations with `npx supabase db push --remote` (the CLI targets a local database without `--remote`; ask the user before adding `--yes`). Then regenerate types with `npx supabase gen types typescript --remote --schema public > src/types/database.ts`.
- Every table enables RLS in the migration that creates it. Default policy: both authenticated users can read; only the author can insert, update, or delete their own rows.
- The client uses only the anon/publishable key. Service-role and VAPID private keys exist only as Edge Function secrets. Only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_VAPID_PUBLIC_KEY` are exposed to the client. Never commit `.env*` files.
- Storage buckets are private with size and MIME limits; files are read through signed URLs.
- Timestamps are `timestamptz` in UTC. Coordinates are plain `lat`/`lng` double precision columns.
- Realtime: Postgres Changes for persisted data, Presence only for "online now". Anything that must trigger a push is a table row, never Broadcast-only.
- Push flow: insert into a table → trigger `private.request_push()` (`pg_net`, URL and the `push` secret key from Vault) → `send-push` Edge Function (`auth: 'secret:push'`, `verify_jwt` off) → notify the other user's subscriptions; delete subscriptions that return 404 or 410. New push sources are added as cases in `send-push` plus a trigger on their table.
- Chess moves are written only through a Postgres function that checks turn and ply. The client validates legality with `chess.js` first.
- Time capsule content is locked by RLS (`unlock_at <= now()` for the non-author) on both `capsule_items` and its storage paths, never by UI alone.

### Tables

`profiles`, `homes`, `statuses`, `fridge_notes`, `pings`, `pins`, `pin_media`, `comments`, `reactions`, `landmarks`, `games`, `game_moves`, `capsules`, `capsule_items`, `push_subscriptions`.

There is no chat/messages table: messaging is limited to fridge notes plus comments and reactions on pins and notes.

## Map rules

- Home bases and landmarks are HTML/SVG markers. Scrapbook pins are a GeoJSON source with a clustered symbol layer, never one DOM marker per pin.
- Tapping a home or landmark opens a full-screen scene route; complex interaction does not happen inside the marker.
- Illustrations are referenced by `art_key` through the registry in `src/assets/art/index.ts` so placeholder SVGs can be swapped for real art without code changes.
- Time-of-day lighting is computed client-side from each home's `timezone`.
- Sleep/awake and mood are set manually. There is no battery indicator; do not add one.

## Coding conventions

- TypeScript strict; no `any`, no non-null assertions on external data. Use the generated database types.
- Function components and hooks only. Named exports. Components in `PascalCase.tsx`, other modules in `camelCase.ts`, hooks named `useThing`.
- Components never call Supabase directly; they use feature hooks.
- Render user content as text. Never use `dangerouslySetInnerHTML`.
- Tailwind utilities for styling; mobile-first; touch targets at least 44px.
- UI text is English and written inline.
- Vitest covers pure logic (format selection, game rules glue, time/lighting math). No snapshot tests.
- Keep changes minimal and scoped to the current milestone. No speculative abstractions.

## Milestones

Current milestone: **M3** (update this line when a milestone is completed).

- **M0 Foundations:** scaffold, tooling, Supabase project and migrations, auto-deploy from `main`.
- **M1 PWA shell + Auth + Map:** manifest, service worker, iOS install onboarding, login, baseline RLS, styled map with two home markers.
- **M2 Home Bases + Push:** home scenes, statuses, lighting, fridge notes (pinboard), end-to-end push.
- **M3 Scrapbook pins:** photos on the pinboard (done); deferred from M2: iPhone checks (open tests in `README.md`, including push), pings, realtime resume handling; then text and photo pins, then voice, then video; clustering; comments and reactions.
- **M4 Landmarks + Chess Arena:** landmark framework, asynchronous chess, "your move" push.
- **M5 Time Capsule + Diner + hardening:** RLS-locked capsules, Date Night Diner, backups, storage meter, real artwork.
