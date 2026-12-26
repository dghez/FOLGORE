# Page transitions

How FOLGORE moves from one page to the next: one file per transition, one middleware for the lifecycle, events only for the extras.

**Use when:** adding or changing a page transition, choosing which one runs (`useTransitionType`), hooking `PAGE_TRANSITION_*` events, or animating something while pages change.

## Where the code goes

| What | Where |
|------|-------|
| How the whole page leaves and enters | `app/middleware/transitions/<name>.js`, one file per transition |
| Scroll reset, events, `done` callbacks, navigation lock, choosing the transition | `app/middleware/page-transition.global.js` |
| Fine-tuning for one page, or something inside a small component | `usePageTransitionEvent` / `useEvent` in that page or component |

Start from the transition file. Use the events only for what the transition can't know about: a title that reveals with the page, a menu that closes on leave. If a page's events end up moving the whole page, or several pages repeat the same tweens, it is a transition: give it its own file.

Don't put page tweens in the middleware or in a layout.

## Transition files

Animations only: no events, no scroll, no `done`.

The code below is a **placeholder**: it shows the shape of the file, not a style to follow. Only the function names and the returned timelines matter. What happens inside is up to the design: any property, ease, duration or number of tweens, on the page or on elements inside it (clip-path, scale, masks, staggered blocks...). Don't copy these values as defaults.

```js
import { gsap } from 'gsap/all'

export default {
    // initial state of the entering page, before it is laid out
    beforeEnter(el) {
        gsap.set(el, { autoAlpha: 0 }) // placeholder
    },

    // optional: initial state of the leaving page, right before it starts to leave
    beforeLeave(el) {
        gsap.set(el, { transformOrigin: '50% 0%', zIndex: 1 }) // placeholder
    },

    // return a timeline, delays included
    leave(el) {
        return gsap.timeline()
            .to(el, { duration: 0.5, autoAlpha: 0, ease: 'power3.in' }) // placeholder
    },

    enter(el) {
        return gsap.timeline({ delay: 0.5 })
            .to(el, { duration: 1, autoAlpha: 1, ease: 'expo.out' }) // placeholder
    },
}
```

- `beforeEnter`, `leave` and `enter` are required, `beforeLeave` is optional. `leave` / `enter` must **return** their timeline: the middleware adds it to its own.
- `leave` and `enter` start together. For a sequence, delay `enter` by the length of `leave`; for an overlap, use a shorter delay.
- The old page is removed when `enter` ends, so `leave` must not last longer than `enter` (delays included) or it is cut.
- `beforeLeave` is for what must be set before the first frame of the leave: stacking order, transform origin, `overflow`. It must be synchronous, and it runs before `beforeEnter`, after the middleware has reset the scroll and positioned the page.
- In `beforeLeave` and `leave`, `y` already holds `-scroll`: move it with relative values (`y: '-=50'`), never absolute ones. Don't change `position`, `top` or `left` either.
- If `enter` moves the page, end with `clearProps: 'transform'`, or `position: fixed` children stay attached to the page instead of the viewport.

## Add a transition

1. Create `app/middleware/transitions/<name>.js`, with the shape above and the animation the design asks for.
2. Import it in `page-transition.global.js` and add it to the `transitions` map:

```js
const transitions = {
    page: defaultTransition,
    slide: slideTransition,
}
```

3. Select it before navigating:

```js
const transitionType = useTransitionType()

const goToProject = () => {
    transitionType.value = 'slide'
    navigateTo('/project')
}
```

The value stays until something changes it, back button included: set it back to `'page'` when only one navigation needs it. A value that isn't in the map runs `default.js`.

To choose by layout or route instead, put the rule in `pickTransition(to, from, type)`, e.g. one transition only when both pages use the same layout.

Don't name a file `transitions/index.js`: Nuxt registers `middleware/*/index.js` as a middleware.

## Events: fine-tuning and small components

```js
import { EVENTS } from '@js/events'

// in a page or a component inside it: only when the transition involves this page
usePageTransitionEvent(EVENTS.PAGE_TRANSITION_ENTER_START, ({ tl }) => {
    tl.fadeUps('[data-js="my-lines"]', { stagger: 0.08 }, '-=0.2')
})

// in something that lives outside the pages (header, menu): every transition
useEvent(EVENTS.PAGE_TRANSITION_LEAVE_START, closeMenu)
```

Payload: `{ to, from, el, tl }`. `usePageTransitionEvent` runs enter events when `to.name` is the current route, leave events when `from.name` is.

| Event | When |
|-------|------|
| `LEAVE_START` | the old page starts leaving, `tl` is the leave timeline |
| `ENTER_START` | the new page is mounted and starts entering, `tl` is the enter timeline |
| `LEAVE_END` | `enter` is over, the old page is about to be removed |
| `ENTER_END` | right after, with the old page gone |

Navigation unlocks when the transition file's `enter` ends. Tweens a page appends to `tl` can run past that point and don't hold it back.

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

1. **First load**: enter events and `beforeEnter` do **not** run on a cold visit. First-paint motion goes in `onMounted` or Intro. To branch on how a page was opened, read `isFirstLoad` (see above).
2. **Scroll**: `onBeforeLeave` stops Lenis, reads `$scroll.y`, jumps to `0` and offsets the leaving page by `-y`. It must stay synchronous, or the new page shows at the old offset. Do not call `window.scrollTo` during transitions.
3. **Always at the top**: every page opens at the top, back / forward and reload included. Two places do it, keep both: `app/router.options.js` replaces Nuxt's `scrollBehavior`, which goes back to the saved position, and the `disableScrollRestoration` plugin turns off the browser's own. `#anchor` links work in the same page and on a cold load; a link to another page's anchor opens that page at the top. On touch the router can't move the `[data-mobile-scroll]` wrapper: use `$scroll.to('#anchor')`.
4. **Fixed elements inside a page**: add `data-js="prevent-sticky-jump"` to them, or they jump when the leaving page gets its transform. The middleware sets their `y`, so don't animate `y` on the same element. Not needed outside the pages (header, menu).
5. **Navigation lock**: `abortNavigation()` while a transition runs. An error thrown in an `ENTER_END` or `APP_RESIZE` listener stops the middleware before it unlocks, and navigation stays blocked.

6. **WebGL objects** follow the page's `x`, `y` and opacity by themselves. Anything else (scale, clip-path, two pages overlapping) needs `enter` / `leave` in the objects: see [keemera](../webgl/keemera.md).

## Related

- [gsap-lenis](gsap-lenis.md) — GSAP / Lenis / ScrollTrigger
- [event-bus](../app/event-bus.md) — event names / priority
- [new-page](../app/new-page.md) — new page wiring
