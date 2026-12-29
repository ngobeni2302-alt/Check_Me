# Check Me services setup

The repository is prepared for Vercel hosting, Supabase schedule sync, and Gemini draft generation. The Gemini API key stays on the server. Supabase uses anonymous sessions so the app can keep schedules private per device without a sign-in screen.

## 1. Create the Supabase project

1. Create a Supabase project for Check Me.
2. Enable anonymous sign-ins in the project’s Auth settings. The app uses this to create a private device session.
3. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
4. Copy the project URL and publishable key from the project’s API settings.

## 2. Deploy the web app and API to Vercel

1. Import the Check Me GitHub repository into Vercel, using the repository root as the project root.
2. Keep the build settings from [`vercel.json`](vercel.json). It runs `npm run vercel-build`, which exports the Expo web app and server routes.
3. Add these project environment variables for Development, Preview, and Production:

   | Variable | Value |
   | --- | --- |
   | `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
   | `GEMINI_API_KEY` | Gemini API key from Google AI Studio; keep this server-side |
   | `GEMINI_MODEL` | Gemini model ID; defaults to `gemini-3.5-flash-lite` |

4. Deploy the project. Vercel uses [`api/index.js`](api/index.js) to serve Expo Router’s server routes and the `dist/client` output.

## 3. Configure native app builds

For iOS and Android production builds, set `EXPO_PUBLIC_API_ORIGIN` to `https://checkme-sigma.vercel.app` in the Expo build environment before creating the app build. Web builds can leave it empty to call the same-origin API.

For local development, copy [`.env.example`](.env.example) to `.env.local`, add the Supabase URL and publishable key, and set `EXPO_PUBLIC_API_ORIGIN` only if the app needs to call a deployed API. `.env.local` is git-ignored. Never put `GEMINI_API_KEY` or `GEMINI_MODEL` in an `EXPO_PUBLIC_` variable or an app build environment.

## 4. Verify

- Open the deployed site and create a schedule. Confirm it appears in Supabase’s `public.schedules` table.
- Try Voice Note or Scan Timetable and create a draft. The server route validates the Supabase session before calling Gemini.
- For native production builds, verify `EXPO_PUBLIC_API_ORIGIN` points to the deployed Vercel project.

Anonymous sessions are tied to the app’s stored session on one device. They do not provide cross-device account recovery or sync between separate guest sessions.
