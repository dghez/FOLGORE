

<p align="center"><img src="brand/logo-github.svg" alt="FOLGORE" width="420"></p>

<p align="center">Yet another Nuxt starter, but this one hits</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.1.0-blue" alt="version">
  <img src="https://img.shields.io/badge/updated-2026--12--20-lightgrey" alt="updated">
</p>

---

Nuxt 4 starter for animation-heavy sites: Lenis, GSAP, Tailwind 4, page transitions.

It is what it is. You may like it or not, i don't care. 
This is still under development, subjected to changes.



Things to add or fix next: [BACKLOG.md](BACKLOG.md)



## Versioning

Version lives in `package.json` and follows [SemVer](https://semver.org): minor for new pieces (plugin, composable, component), patch for fixes, major for breaking changes to how a project built on FOLGORE is wired. Every change goes under `Unreleased` in [CHANGELOG.md](CHANGELOG.md); on release, rename that section to the new version and date, bump `package.json`, update the version and updated badges under the logo, and tag (`git tag v0.2.0`).



## Pieces

- [x] ~~Tailwind~~

- [ ] Plugins
  -  [x] ~~Lenis / Scroll~~
  -  [x] ~~Resize~~
  -  [x] ~~Ticker~~
  -  [x] ~~Device~~
  -  [x] ~~Scroll Restoration~~
  -  [x] ~~Debug~~
  
- [x] ~~Eslint~~

- [x] ~~Page transitions~~
  
  - [x] ~~Block pop state~~
  
- [x] ~~SEO~~

  - [x] ~~useSeo~~

- [x] ~~Custom events~~

- [x] YAML support

- [x] Store / pinia

  - [x] ~~useStaticStore / useReactiveStore~~
  - [x] set debug by default

  

## Composables

- `useEvent`: bind/unbind events using the Event class
- `useTransitionType`: for page transitions, used in middleware
- `usePageTransitionEvent`: a shortcut for page transitions events (enter, leave etc)
- `useSeo`: seo customization x page
- `useStaticStore` & `useReactiveStore`: get static/reactive values from the `pinia` store. It supports multiple stores if needed.



## Library Components

- `<LibraryImage />`: static images component, supports loading / decoding and more
- `<LibraryIntro />`: cover everything base logic



 ## Javascript helpers

- `Events`: an event bus class, for events. It supports `priority` so you can change the order of the callbacks
- `common`: includes some fancy reusable things



## TIPS

1. Apparently Tailwind4 is messing with Nuxt4 but everything is fixed if you run a `pnpm generate` before starting. FOUC should be fixed in this way. (TBC, looks solved now).

   

## New project

FOLGORE comes with WebGL ([Keemera](https://www.npmjs.com/package/@dghez/keemera), three.js) and a demo page, `/keemera`. Before starting, ask your agent to follow the [`remove-keemera`](docs/skills/webgl/remove-keemera.md) skill:

- **The project uses WebGL**: "remove the Keemera demo"
- **It doesn't**: "remove Keemera"

The skills stay in both cases, so an agent can put it back when you need it. Skip this step and every visitor downloads three.js and the files of the demo, even if no page uses them.



## Setup

Make sure to install dependencies:

```bash
pnpm install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

If port 3000 is taken, the server automatically starts on the next free one (3001, 3002, ...). The URL is printed in the terminal.

## Production

Build the application for production:

```bash
pnpm generate

```

Locally preview production build:

```bash
pnpm preview

```

---



