# FOLGORE — Agent Guide

Nuxt 4 starter for creative/animation-heavy websites: Lenis smooth scroll, GSAP, Tailwind 4, Pinia, custom page transitions, and a priority-based event bus. Statically generated (`nuxt generate`), no server routes.

## Commands

- `pnpm dev` — dev server on http://localhost:3000. If the port is taken, Nuxt automatically uses the next free one (3001, 3002, ...): read the URL it prints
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

- `$resize` — window dimensions and breakpoints (`ww`, `wh`, `small`, `mouse`, `bounds`, and `reactiveMouse`, the ref to watch), plus `add(cb)`/`remove(cb)` for resize callbacks. Driven by a debounced `ResizeObserver`.
- `$scroll` — Lenis instance (`lenis`), current position (`y`), and `to(target, duration)` for animated scrolling. Lenis is driven by the GSAP ticker and keeps ScrollTrigger in sync. It scrolls the window on desktop and the `[data-mobile-scroll]` wrapper in `app.vue` on touch (2px taller than the screen, or Android Chrome scrolls its browser bar away), and is recreated when the device switches: read `$scroll.lenis` each time, don't store it.
- `$device` — user agent info (via `detect-ua`) and feature flags (`hasTouch`, `lowPowerMode`, `reducedMotion`, ...)
- `gsap` — registers `CustomEase` (`snappy`, `expo-hard`, `unmask`) and effects (`masks`, `fadeUps`)
- `debug` — sets `isDebug` in the Pinia store from the `?debug` query param
- `disableScrollRestoration` — turns off the browser's own scroll restoration; the router's is turned off in `app/router.options.js`, so pages always open at the top
- `ticker` — self-explanatory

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

The middleware owns the lifecycle (scroll reset, events, `done` callbacks, navigation lock) and picks the animation from `app/middleware/transitions/`, one file per transition, by the value of `useTransitionType()` (`default.js` when nothing matches). Those files hold animations only: `beforeEnter(el)` sets the entering page's initial state, the optional `beforeLeave(el)` the leaving one's, `leave(el)` / `enter(el)` return GSAP timelines. A new transition is a new file there, not tweens in the middleware, a layout or a page.

The middleware emits `PAGE_TRANSITION_{ENTER,LEAVE}_{START,END}` on the event bus with the timeline attached (`{ to, from, el, tl }`). Use them, via `usePageTransitionEvent`, only for fine-tuning a page or for things that happen inside small components. Navigation is blocked (`abortNavigation`) until the enter timeline ends.

The middleware also ends the first load: the main store's `isFirstLoad` is `true` on a cold load and set to `false` (never back) on the first real navigation, before the new page is created. Pages read it once at setup with `const { isFirstLoad } = useStaticStore('main')` to tell a cold load from a navigation (enter events don't fire on a cold load).

### WebGL (`app/assets/js/webgl/`)

**Before any WebGL work, read every `SKILL.md` in `node_modules/@dghez/keemera/skills/`, then our [keemera](docs/skills/webgl/keemera.md) skill.** The first explain the library, the second how FOLGORE uses it. Keep `@dghez/keemera` pinned to an exact version and don't upgrade it unless asked.

One Keemera instance for the whole site, exported by `Keemera.js` and mounted by `<Webgl />` in the default layout. Components create their objects (`new Logo({ store, el })`) and add them with `keemera.addToPage(route.path, ...objects)`; the page-transition middleware and `<LibraryIntro />` make the pages enter, leave and go. FOLGORE drives its tick and resize. On touch the canvas scrolls with the page instead of staying fixed, so objects don't trail behind their boxes. Pages with `definePageMeta({ webgl: true })` show only when their objects are ready. `/keemera` is a demo page: in a new project use the [remove-keemera](docs/skills/webgl/remove-keemera.md) skill, to take out the demo or all of Keemera.

## Conventions and gotchas

- Site identity (URL, name, description, share image, theme color, Twitter handle) lives only in the constants at the top of `app/composables/useSeo.js`; `nuxt.config.ts` imports them. A new project updates them there and replaces the placeholder `public/share.jpg` (1200x630).
- Global CSS lives in `app/assets/css/` (`main.css` imports `typography.css`, `variables.css`, `tailwind.css`). The root font size is fluid (based on `--size` in `variables.css`), so `rem` values scale with the viewport — prefer `rem` over `px`. Style with Tailwind utilities first. Colors, fonts and other reused values are declared in `variables.css` and mapped in `tailwind.css`; spacing and sizes stay inline.
- Layout primitives: `.site-max` (padded container) and `.main-grid` (6-col mobile / 12-col desktop grid) from `main.css`.
- `<LibraryImage />` for static images (lazy load + fade-in), `<LibraryJesperMedia />` for CMS media objects (responsive image/video, not ready for use).
- Log every change under `Unreleased` in `CHANGELOG.md` (Keep a Changelog format). Ideas for later go in `BACKLOG.md`, not in code TODOs. Version is in `package.json` (SemVer); on release also update the version and updated badges under the README logo.
- Do not commit `.DS_Store`, `dist`, `.output`, or `.nuxt`.

## Skills (AI-agnostic)

Task playbooks live in [`docs/skills/`](docs/skills/) — one markdown file per workflow, grouped by area (`docs/skills/<area>/<skill>.md`). Read the matching skill before implementing that kind of change. Edit those files to update guidance; do not duplicate them elsewhere. A new skill goes in the area it fits (add an area only when none does) and gets a row below, or agents will not find it.

**`app/`** — pages, components, stores, events

| Skill | When |
|-------|------|
| [new-page](docs/skills/app/new-page.md) | New route / `app/pages/*.vue` / SEO |
| [new-component](docs/skills/app/new-component.md) | New Vue component / Library vs feature |
| [new-store](docs/skills/app/new-store.md) | Pinia store + dual store registration |
| [naming](docs/skills/app/naming.md) | Naming a file, component, `ref` or store |
| [event-bus](docs/skills/app/event-bus.md) | `EVENTS`, `PRIORITY`, `useEvent` |

**`motion/`** — animation, scroll, transitions

| Skill | When |
|-------|------|
| [page-transitions](docs/skills/motion/page-transitions.md) | New or changed page transition / `useTransitionType` / `usePageTransitionEvent` |
| [gsap-lenis](docs/skills/motion/gsap-lenis.md) | GSAP, Lenis, `$scroll`, ScrollTrigger, ticker |

**`webgl/`** — Keemera, three.js

| Skill | When |
|-------|------|
| [keemera](docs/skills/webgl/keemera.md) | 3D object, WebGL image or scene on a page / preload / `keemera.addToPage`. Read the skills in `node_modules/@dghez/keemera/skills/` first |
| [remove-keemera](docs/skills/webgl/remove-keemera.md) | New project: take out the demo, or everything if it doesn't use WebGL. Also to put Keemera back |

**`styling/`** — CSS, layout, typography

| Skill | When |
|-------|------|
| [tailwind](docs/skills/styling/tailwind.md) | Any Tailwind class or CSS: fluid scale, spacing, `f-*` text styles, colors and variables, breakpoints, grid, hover |
