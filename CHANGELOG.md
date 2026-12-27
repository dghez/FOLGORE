# Changelog

All notable changes to FOLGORE. Format based on [Keep a Changelog](https://keepachangelog.com), versions follow [SemVer](https://semver.org).

## [Unreleased]

### Added

- WebGL with [Keemera](https://www.npmjs.com/package/@dghez/keemera): one instance for the whole site (`app/assets/js/webgl/Keemera.js`, `<Webgl />` in the default layout), objects grouped by page with `keemera.addToPage(route.path, ...objects)`
- `definePageMeta({ webgl: true })`: the page waits for its WebGL objects, on a cold load and on a navigation
- `/keemera` test page: a preloaded logo (model and gold matcap) and two pictures that load in the background, drawn over their `<img>`, which stays as the fallback
- `keemera` skill, in the new `webgl/` area
- `remove-keemera` skill, to take out the demo or all of Keemera and to put it back, and a "New project" step in the README
- `naming` skill: files, components, refs and stores
- `BACKLOG.md`, versioning section in the README, this changelog
- `useSeo`: `og:url`, `twitter:site`, share image width and height
- Site-wide default meta tags (title, description, share image, Twitter card, theme color) in `nuxt.config.ts`
- Placeholder `public/share.jpg` (1200x630)
- Mobile scroll wrapper in `app.vue` (`[data-mobile-scroll]`): touch devices scroll inside it, desktop scrolls the window
- `has-not-hover` CSS variant
- `html` and `body` are locked in CSS on touch, from the first paint, when the wrapper is there
- `$resize.reactiveMouse`, the `mouse` ref to watch

### Changed

- Page transitions: the middleware makes the WebGL pages leave, enter and go, with its own timelines
- `<LibraryIntro />` waits for the WebGL objects of the first page, when it has `webgl: true`
- Page transitions: one file per transition in `app/middleware/transitions/`, chosen with `useTransitionType()`; the middleware keeps only the lifecycle
- Page transitions: the old page is removed when the enter ends (`PAGE_TRANSITION_LEAVE_END` now fires there), so the two can overlap
- `css-scale` skill is now `tailwind`: why and how we use Tailwind, where values and styles go, classes that fail silently, GSAP
- Skill examples target elements with `data-js`, not with classes
- CSS variables in kebab-case: `--container-padding`, `--grid-gutter`, `--body-font-size`
- Element refs end in `Ref`, booleans start with `is` (`LibraryImage`, `LibraryIntro`)
- Colors are declared in `variables.css`, `tailwind.css` only maps them
- `docs/skills/` playbooks grouped by area: `app/`, `motion/`, `styling/`
- README header (logo that follows the GitHub light/dark theme, tagline, badges) and intro line
- `pnpm dev` runs with `--host`, to open the site from a phone on the same network
- README and `AGENTS.md` say that `pnpm dev` automatically uses the next free port when 3000 is taken
- pnpm instead of npm (`pnpm-lock.yaml`, `pnpm-workspace.yaml`), Node 22.24.0 in `.nvmrc`
- Site identity lives only in the `useSeo.js` constants, imported by `nuxt.config.ts`
- `useSeo` only sets the tags a page overrides; titles read `WEBSITE NAME - Page`
- `useSeo` tags use `key` instead of `hid`

### Fixed

- The browser bar of Android Chrome stays put while scrolling: the mobile scroll wrapper is 2px taller than the screen, or Chrome treats it as the page. At its ends the scroll doesn't pass to the page
- On touch, WebGL objects no longer trail behind their boxes while the page scrolls: the canvas scrolls with it instead of being fixed, and is 10% of the screen taller above and below ([Lusion's technique](https://github.com/lusionltd/WebGL-Scroll-Sync))
- Pages always open at the top: back and forward went back to the saved scroll position (`app/router.options.js`)
- `useEvent` and `usePageTransitionEvent` default to `PRIORITY.instant`; the uppercase key they used didn't exist
- Classes Tailwind doesn't know replaced: `l-0 t-0` with `left-0 top-0` in the Header, `bg-purple` with `bg-debug` in `LibraryJesperMedia`
- `--ease-DEFAULT` removed from `tailwind.css`, it had no effect
- `.f-h1` works: a stray `*/` in `typography.css` made the build drop it. It is 6rem on mobile, 10rem from `sm`
- `position: fixed` elements inside a page (`data-js="prevent-sticky-jump"`) no longer jump when the page leaves, and stay fixed to the viewport after it enters
- `globals`, imported by `eslint.config.js`, is a direct dependency
- Canonical URL no longer includes query params or hash
- Charset is `utf-8` instead of `utf-16`
- On touch, `$resize` also runs when the content changes size (`[data-mobile-scroll-content]` is observed): all the resize callbacks, ScrollTrigger refresh and Lenis included
- Touch devices can scroll pages without a `[data-mobile-scroll]` wrapper
- Lenis is recreated when the device switches between mouse and touch; `$scroll.lenis` and `APP_TICK` always use the current instance, and the resize callback is added only once
- Lenis runs first on the GSAP ticker, so code that reads the scroll is not a frame behind
- `APP_RESIZE` emitted at the end of a page transition carries its payload (`ww`, `wh`, `small`)


## [0.1.0] - 2026-12-20

First versioned release: everything built so far.

### Added

- Nuxt 4 setup with Tailwind 4, ESLint, fluid rem scale and `--vh` calculations
- Plugins: `scroll` (Lenis + ScrollTrigger), `resize`, `ticker`, `device`, `disableScrollRestoration`, `debug`, `gsap` (eases and effects)
- Event bus with `EVENTS` map and `PRIORITY`, `useEvent`
- Page transitions middleware, `useTransitionType`, `usePageTransitionEvent`, popstate blocking
- `useSeo` and sitemap
- Pinia store with `useStaticStore` / `useReactiveStore`, `isDebug`, `isFirstLoad` set by the transition middleware
- `<LibraryImage />`, `<LibraryIntro />`
- YAML imports
- Font-face example
- `AGENTS.md` and `docs/skills/` playbooks

[Unreleased]: https://github.com/dghez/FOLGORE/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/dghez/FOLGORE/releases/tag/v0.1.0
