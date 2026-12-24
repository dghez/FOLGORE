import { gsap } from 'gsap/all'

/**
 * Default page transition: animations only.
 * The lifecycle (scroll, events, done callbacks, navigation lock) lives in page-transition.global.js,
 * which adds the timelines returned by leave() / enter() to its own.
 *
 * Sequential: the leaving page drifts up and fades out, then the entering one rises and fades in.
 */
export default {
    // initial state of the entering page, before it is laid out
    beforeEnter(el) {
        gsap.set(el, { autoAlpha: 0.01, y: 50 })
    },

    leave(el) {
        // y already holds -scroll (set by the middleware), so move relative to it
        return gsap.timeline({ delay: 0.1 })
            .to(el, { duration: 0.35, autoAlpha: 0, y: '-=50', ease: 'power1.in' })
    },

    enter(el) {
        // starts once the leave is over; transform cleared at the end so fixed children stay fixed to the viewport
        return gsap.timeline({ delay: 0.45 })
            .to(el, { duration: 0.35, autoAlpha: 1, y: 0, ease: 'power1.out', clearProps: 'transform' })
    },
}
