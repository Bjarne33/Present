# Present

A private, map-based app for a long-distance couple. Instead of a chat feed, the main screen is a map showing both homes as illustrated houses. Each home has its own scene with time-of-day lighting, sleep/awake status, mood, and a fridge for sticky notes.

It is a Progressive Web App for exactly two users: one on iPhone and one on Android, both installed via "Add to Home Screen". It runs entirely on free tiers, with no app store.

## Stack

- Vite, React and TypeScript, installable as a PWA via `vite-plugin-pwa`
- MapLibre GL JS with OpenFreeMap tiles
- Supabase: Postgres with row-level security, Auth, and later Realtime, Storage and Edge Functions
- Cloudflare Pages, which deploys every push to `main`

Project conventions and the milestone plan are in [.github/copilot-instructions.md](.github/copilot-instructions.md).

## Development

Create `.env.local` with the project URL and the publishable key from the Supabase dashboard:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Then:

```bash
npm install
npm run dev      # local dev server; skips the install screen
npm run build    # production build
npm run lint
npm test
```

Database changes are SQL files in `supabase/migrations/`. Apply them and regenerate the types with:

```bash
npx supabase db push --remote
npx supabase gen types typescript --remote --schema public > src/types/database.ts
```

## Open tests

First checks of the installed app on the iPhone (iOS 27.2). Installing to the home screen has been confirmed; these are still open:

- [ ] Typing in the fridge note form doesn't zoom the page, and the buttons stay visible above the keyboard.
- [ ] On the map, the Sign out button sits below the Dynamic Island, and the attribution sits above the home bar. The strip behind the status bar looks right.
- [ ] In the home scene, "← Map" and the bottom of the page are clear of the notch and home bar, in portrait and landscape.
- [ ] After swiping the app away and reopening it, you are still signed in.
- [ ] The iPhone is signed in as the person who uses it, and the status editor appears on their own home.
- [ ] Pinch and drag move only the map, not the whole page, and tapping a marker opens the scene.
- [ ] "← Map" always leads back to the map.
- [ ] A mood change and a fridge note made on one phone show up on the other after reopening the app, in both directions.
- [ ] In airplane mode, the app starts and shows error messages instead of a blank screen.
- [ ] After a new deploy, the app reloads itself onto the new version within a few seconds of opening.
- [ ] Push notifications (confirmed on Android): in the installed app, "🔔 Turn on notifications" asks for permission and then disappears. With the app fully closed, a note written on the Android phone shows "New note from …" on the iPhone, and tapping it opens that home. A note written on the iPhone does the same on the Android phone.
