# Page transitions

Extends FOLGORE GSAP page transitions via `usePageTransitionEvent` timelines.

**Use when:** adding enter/leave animation, hooking `PAGE_TRANSITION_*` events, `useTransitionType`, or changing route transition behavior.

Base fade lives in `app/middleware/page-transition.global.js`. Pages **append** tweens to the emitted timeline — do not fork middleware for page-specific motion.

## Hook from a page

```js
import { EVENTS } from '@js/events'

usePageTransitionEvent(EVENTS.PAGE_TRANSITION_ENTER_START, ({ tl, el }) => {
    tl.fadeUps('.my-lines', { stagger: 0.08 }, '-=0.2')
})

usePageTransitionEvent(EVENTS.PAGE_TRANSITION_LEAVE_START, ({ tl }) => {
    // optional leave tweens on leaveTl
})
```

Payload: `{ to, from, el, tl }`.

`usePageTransitionEvent` scopes callbacks: enter only when `to.name` matches the current route; leave when `from.name` matches.

## Cold load vs navigation: `isFirstLoad`

`isFirstLoad` (main store) is `true` until the first real navigation. The middleware sets it to `false` (never back) when `from.fullPath !== to.fullPath`, after the `isTransitioning` abort check (a blocked navigation doesn't count) and before the new page is created, so that page already reads `false`. The initial load also runs the middleware, with `from === to`, and leaves it `true`.

Read it **once** at setup from the raw store, as a plain copy: it tells this page how it was opened and must not change while the page lives.

```js
// top of <script setup>
const { isFirstLoad } = useStaticStore('main') // plain value, not reactive

onMounted(() => {
    if (isFirstLoad) {
        // cold load: no enter event, animate here
    }
})
```

Inside `PAGE_TRANSITION_ENTER_*` callbacks it is always `false` (enter events don't run on a cold load); it matters in code that runs in both cases (setup, `onMounted`, shared helpers).

Do not use `useReactiveStore('main')` for it: the ref flips to `false` on the next navigation, while the page is leaving.

## Prefer registered GSAP effects

From `app/plugins/gsap.js` (also see [gsap-lenis](gsap-lenis.md)):

- Effects: `masks`, `fadeUps` (timeline-extendable: `tl.masks(...)`, `tl.fadeUps(...)`)
- Eases: `snappy`, `expo-hard`, `unmask`

## Gotchas

1. **First load** — `onBeforeEnter` / enter events do **not** run on cold visit. First-paint motion → `onMounted` or Intro. To branch on how a page was opened, read `isFirstLoad` from the main store (see below).
2. **Leave scroll freeze** — middleware captures `$scroll.y`, jumps Lenis to `0` immediately, absolute-positions the leaving page. Do not call `window.scrollTo` during transitions.
3. **Nav lock** — `abortNavigation()` while `isTransitioning`. Rapid clicks fail until the timeline finishes.
4. **`useTransitionType()`** — defaults to `'page'`. Middleware sets `t.name` from it but does **not** branch on type yet. Changing `.value` only names the transition until middleware gains `t.name` logic. Do not invent extra middleware files.

## Related

- [gsap-lenis](gsap-lenis.md) — GSAP / Lenis / ScrollTrigger
- [event-bus](../app/event-bus.md) — event names / priority
- [new-page](../app/new-page.md) — new page wiring
