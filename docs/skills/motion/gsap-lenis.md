# GSAP + Lenis

FOLGORE GSAP + Lenis stack: eases, effects, `$scroll`, ScrollTrigger sync, `APP_TICK`, and client-only plugin order.

**Use when:** animating, scrolling programmatically, using ScrollTrigger, or reading `$scroll` / `$resize` / `$device`.

All animation plugins are **client-only**. Order in `nuxt.config.ts` must stay:

`resize` → `scroll` → `ticker`

Do not reorder.

## `$scroll` (`app/plugins/scroll.js`)

```js
const { $scroll } = useNuxtApp()

$scroll.to(0)           // number = scroll Y
$scroll.to('#section')  // selector
$scroll.to(el, 1.2)     // Node + duration
$scroll.y               // current Lenis scroll
$scroll.lenis           // raw Lenis instance
```

Always read `$scroll.lenis` when you need it, never keep a reference: the instance is recreated when the device switches between mouse and touch (`$resize.reactiveMouse`).

### Touch wrapper (`app/app.vue`)

Desktop scrolls the window. Touch devices scroll inside `[data-mobile-scroll]` (fixed, `overflow-y: auto`) with `html` and `body` locked in `main.css`, so `window.scrollY` stays `0`: read `$scroll.y`. The wrapper is 2px taller than the screen on purpose: Android Chrome treats a scroller exactly as big as the screen as the page itself and scrolls its browser bar away, the lock alone doesn't prevent it. ScrollTrigger's default `scroller` is set to match. On touch, content that grows does not resize `<html>`: `$resize` also observes `[data-mobile-scroll-content]`, so the resize callbacks (ScrollTrigger refresh and `lenis.resize` included) and `APP_RESIZE` run then too. The WebGL canvas scrolls inside it as well: see [keemera](../webgl/keemera.md#on-touch-the-canvas-scrolls-with-the-page).

Lenis uses `autoResize: false` — resize goes through `$resize` / `APP_RESIZE` (already wired).

## Frame loop and scroll events

```js
import { EVENTS, PRIORITY } from '@js/events'

useEvent(EVENTS.APP_TICK, ({ y, time, ratio, force }) => {
    // per-frame; force ≈ scroll lag
}, PRIORITY.high)

useEvent(EVENTS.APP_SCROLL, ({ y, target, lenis }) => {
    // Lenis scroll callback
}, PRIORITY.mid)
```

ScrollTrigger is already synced (`ScrollTrigger.update` on scroll; `refresh` + `lenis.resize` on resize). Lenis is first on the GSAP ticker, so other ticker callbacks read the current frame's scroll. Do **not** add a second RAF to drive Lenis.

## Registered eases and effects (`app/plugins/gsap.js`)

| Name | Kind |
|------|------|
| `snappy`, `expo-hard`, `unmask` | CustomEase |
| `masks` | effect — `yPercent: 100` stagger (text unmask) |
| `fadeUps` | effect — `y: 5rem`, `alpha: 0` stagger |

```js
import { gsap } from 'gsap'

tl.masks('[data-js="line"]', {}, 0)
tl.fadeUps('[data-js="block"]', { stagger: 0.1 }, 0)
```

## SSR / prerender

Never read `$scroll`, `$resize`, or `$device` during SSR/prerender. `useNuxtApp()` at setup top-level is fine if values are only used inside callbacks or `onMounted`.

## reducedMotion

`$device.features.reducedMotion` is a **MediaQueryList** — check `.matches`. Nothing in the stack gates GSAP/Lenis on it today; gate yourself if required.

## Related

- [page-transitions](page-transitions.md) — page enter/leave timelines
- [event-bus](../app/event-bus.md) — `useEvent` / `EVENTS`
- [tailwind](../styling/tailwind.md#with-gsap) — no `translate-*` / `transition-*` classes on what GSAP animates
