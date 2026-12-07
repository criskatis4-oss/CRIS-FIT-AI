# CRIS FIT AI agent instructions

## Project overview

- This is a single-page fitness and nutrition app built with vanilla HTML, CSS, JavaScript, Vite, and Supabase Auth.
- The app is a static, responsive site: `index.html` contains the page structure, `style.css` contains the shared visual system, and `script.js` contains most client-side behavior.
- Use ES modules where JavaScript imports are already used. Keep browser-only code compatible with modern browsers.
- Do not introduce a framework or rewrite the app architecture unless the user explicitly requests it.

## Repository layout

- `index.html`: page markup and section IDs. Preserve existing section anchors and accessible labels.
- `style.css`: global theme, component styles, responsive breakpoints, and reduced-motion behavior.
- `script.js`: navigation, reveal effects, workout/meal planning, progress tracking, dashboard/profile, and chat UI.
- `account-auth.js`: Supabase account registration, sign-in, sign-out, session restoration, and profile UI behavior.
- `supabase.js`: environment validation and public Supabase client creation.
- `supabase-entry.js`: guarded dynamic import and initialization of account authentication.
- `package.json`: Vite scripts and dependencies.

## Working conventions

- Make the smallest complete change that addresses the request.
- Reuse existing DOM helpers and patterns, especially `createPlanElement`, `replaceChildren`, form guards, status messages, and event handlers in `script.js`.
- Keep feature logic near its existing area instead of scattering small helpers across files.
- Preserve the existing dark athletic visual style, Barlow Condensed headings, DM Sans body text, and lime accent (`--green: #c1fb37`).
- Use concise, descriptive names consistent with the existing codebase.
- Do not add TypeScript, a router, state library, or build-time CSS framework for a local UI-only change.

## HTML, CSS, and accessibility

- Keep semantic sectioning, form labels, `aria-*` attributes, live status regions, keyboard behavior, and the skip link intact.
- Add corresponding styles at the existing relevant place in `style.css`; maintain `min-width: 320px`, desktop/tablet/mobile breakpoints, and `prefers-reduced-motion` support.
- Preserve focus states and sufficient contrast. Do not rely on color alone for status or state.
- For UI changes, verify desktop and narrow viewport layouts and check that menus, dialogs, forms, and generated cards remain usable.
- Do not replace native controls with custom controls unless there is a clear accessibility need.

## JavaScript behavior

- Treat `script.js` and `account-auth.js` as vanilla browser code. Guard optional DOM lookups before attaching behavior.
- Prefer `textContent`, DOM nodes, and `replaceChildren` over HTML string injection.
- Prevent form default submission and return early for invalid or unavailable state.
- Preserve reduced-motion handling and avoid adding animations that ignore `prefers-reduced-motion`.
- Local profile and progress data uses browser `localStorage` keys `crisFitUserProfileV1` and `crisFitProgressTrackerV1`. Validate parsed data and retain safe fallbacks.
- Custom DOM event `crisfit:progress-updated` must remain synchronized with dashboard/profile updates.

## Supabase and configuration

- Supabase configuration belongs in Vite environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- `.env` is ignored and must never be committed or included in diffs or sample output.
- Only frontend publishable or anon keys are permitted. Never add a service-role or secret key to browser code.
- Keep the existing configuration validation and unavailable-auth fallback behavior in `supabase.js` and `account-auth.js`.
- Do not log credentials, access tokens, passwords, or full environment values.

## Commands and validation

- Install dependencies with `npm install` only when `node_modules` is missing.
- Start the local app with `npm run dev`.
- Build the app with `npm run build`.
- There is currently no test or lint script. After JavaScript or UI changes, run `npm run build`, then manually verify the affected page section in a browser.
- Check authentication changes with missing configuration, failed requests, registration, sign-in, sign-out, and session restoration when credentials are available.
- Do not commit `node_modules` or `dist`.
