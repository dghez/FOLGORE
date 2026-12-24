# FOLGORE — Agent Guide

Nuxt 4 starter for creative/animation-heavy websites: Lenis smooth scroll, GSAP, Tailwind 4, Pinia, custom page transitions, and a priority-based event bus. Statically generated (`nuxt generate`), no server routes.

## Commands

- `pnpm dev` — dev server on http://localhost:3000
- `pnpm generate` — static production build (this is the deploy target, not `build`)
- `pnpm preview` — preview the generated output
- Node version is pinned in `.nvmrc`
- Package manager is pnpm: `pnpm install`, `pnpm add`. Do not commit a `package-lock.json`. pnpm only exposes direct dependencies, so everything imported in the code must be in `package.json`

## Code style

- Plain JavaScript, not TypeScript (despite `tsconfig.json` — do not convert files to TS)
- 4-space indentation, no semicolons, single quotes (enforced by ESLint, see `eslint.config.js`)
- `@js/*` alias resolves to `app/assets/js/*` (defined in both `nuxt.config.ts` and `tsconfig.json` — keep them in sync if you touch aliases)
- Components live in folders with an `index.vue` (e.g. `app/components/Library/Image/index.vue`, used as `<LibraryImage />`)

## Architecture

### Plugins (all client-only, registered in `nuxt.config.ts`)

Plugins provide app-wide singletons via injection. Order matters: `resize` must load before `scroll`, and `scroll` before `ticker`.

- `$resize` — window dimensions and breakpoints (`ww`, `wh`, `small`, `mouse`, `bounds`), plus `add(cb)`/`remove(cb)` for resize callbacks. Driven by a debounced `ResizeObserver`.
- `$scroll` — Lenis instance (`lenis`), current position (`y`), and `to(target, duration)` for animated scrolling. Lenis is driven by the GSAP ticker and keeps ScrollTrigger in sync.
- `$device` — user agent info (via `detect-ua`) and feature flags (`hasTouch`, `lowPowerMode`, `reducedMotion`, ...)
- `gsap` — registers `CustomEase` (`snappy`, `expo-hard`, `unmask`) and effects (`masks`, `fadeUps`)
- `debug` — sets `isDebug` in the Pinia store from the `?debug` query param
- `disableScrollRestoration`, `ticker` — self-explanatory

Because everything is client-only, never access `$scroll`/`$resize`/`$device` in code that runs during SSR/prerender (top-level of `setup` is fine only if the value is used inside callbacks or `onMounted`).

### Event bus (`app/assets/js/events/`)

A vanilla emitter (not Vue-reactive) shared between Vue and plain JS. Event names live in the `EVENTS` map (`APP_TICK`, `APP_RESIZE`, `APP_SCROLL`, `PAGE_TRANSITION_*`); callbacks accept a `PRIORITY` to control invocation order (lower runs first). Always add new event names to `EVENTS` — `on()` warns on unknown events.

In components, do not call `events.on/off` directly; use the composables below so listeners are cleaned up on unmount.

### Composables

- `useEvent(event, cb, priority)` — bind/unbind an event bus listener over the component lifecycle
- `usePageTransitionEvent(event, cb)` — like `useEvent` but scoped to the current route (fires only when the transition involves this page)
- `useSeo({ title, description, image, imageWidth, imageHeight })` — per-page meta tags. Site-wide defaults are set in `app.head` in `nuxt.config.ts`; `useSeo` only overrides what the page passes, plus canonical and `og:url`
- `useStaticStore(id)` / `useReactiveStore(id)` — Pinia access; static returns the raw store (destructure actions), reactive returns `storeToRefs` (destructure state). New stores must be registered in the `stores` map inside both composables. Call them at the top of `<script setup>` (or the plugin/composable body), before any other logic, so store bindings are defined once and available to everything below.
- `useTransitionType()` — shared state that selects which transition the middleware runs

### Page transitions (`app/middleware/page-transition.global.js`)

All transitions are defined in this global middleware using GSAP timelines. It emits `PAGE_TRANSITION_{ENTER,LEAVE}_{START,END}` on the event bus with the timeline attached (`{ to, from, el, tl }`), so pages hook into transitions via `usePageTransitionEvent` and add tweens to `tl` rather than editing the middleware. Navigation is blocked (`abortNavigation`) while a transition is in flight.

The middleware also ends the first load: the main store's `isFirstLoad` is `true` on a cold load and set to `false` (never back) on the first real navigation, before the new page is created. Pages read it once at setup with `const { isFirstLoad } = useStaticStore('main')` to tell a cold load from a navigation (enter events don't fire on a cold load).

## Conventions and gotchas

- This is the `website` branch: the FOLGORE product site, built on the starter. The starter lives on `main` and stays neutral. Merge `main` into `website`, never the other way; starter fixes go on `main` first. `CHANGELOG.md` is the starter's: don't log site changes there.
- Site identity (URL, name, description, share image, theme color, Twitter handle) lives only in the constants at the top of `app/composables/useSeo.js` (also `REPO_URL`, for the header and homepage links); `nuxt.config.ts` imports them. A new project updates them there and replaces `public/share.jpg` (1200x630).
- Global CSS lives in `app/assets/css/` (`main.css` imports `typography.css`, `variables.css`, `tailwind.css`). The root font size is fluid (based on `--size` in `variables.css`), so `rem` values scale with the viewport — prefer `rem` over `px`.
- Layout primitives: `.site-max` (padded container) and `.main-grid` (6-col mobile / 12-col desktop grid) from `main.css`.
- Brand: blue `#1f2bff`, lime `#d2ff1f` and navy `#0a0d4d` are the `blue`, `lime` and `navy` Tailwind colors (navy is for text on lime, `blue-deep` for shapes on the blue background). `<Logo />` is the animated logo (`:animated="false"` for a still one), `<LogoMark />` the bolt alone, in the current text color. The body font is Kanit. The display font is Folgore Saetta (`font-display`, used by `.f-h1`): capitals only, a single weight, already slanted. Logo SVGs and the installable font are in `brand/`; icons and `share.jpg` in `public/` are FOLGORE's, so a new project replaces them.
- `<LibraryImage />` for static images (lazy load + fade-in), `<LibraryJesperMedia />` for CMS media objects (responsive image/video, not ready for use).
- Log every change under `Unreleased` in `CHANGELOG.md` (Keep a Changelog format). Ideas for later go in `BACKLOG.md`, not in code TODOs. Version is in `package.json` (SemVer); on release also update the version and updated badges under the README logo.
- Do not commit `.DS_Store`, `dist`, `.output`, or `.nuxt`.

## Skills (AI-agnostic)

Task playbooks live in [`docs/skills/`](docs/skills/) — one markdown file per workflow. Read the matching skill before implementing that kind of change. Edit those files to update guidance; do not duplicate them elsewhere.

| Skill | When |
|-------|------|
| [new-page](docs/skills/new-page.md) | New route / `app/pages/*.vue` / SEO |
| [new-component](docs/skills/new-component.md) | New Vue component / Library vs feature |
| [page-transitions](docs/skills/page-transitions.md) | Enter/leave GSAP / `usePageTransitionEvent` |
| [gsap-lenis](docs/skills/gsap-lenis.md) | GSAP, Lenis, `$scroll`, ScrollTrigger, ticker |
| [event-bus](docs/skills/event-bus.md) | `EVENTS`, `PRIORITY`, `useEvent` |
| [css-scale](docs/skills/css-scale.md) | Rem scale, spacing, `text-*`, breakpoints, grid |
| [new-store](docs/skills/new-store.md) | Pinia store + dual store registration |
