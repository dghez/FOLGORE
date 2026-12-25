import { gsap } from 'gsap/all'
import events, { EVENTS } from '@js/events'
import { qsa } from '@js/utils/common'
import keemera from '@js/webgl/Keemera'

import defaultTransition from './transitions/default'

let leaveTl, enterTl, leaveCb
let isTransitioning = false

// One file per transition (./transitions/*.js, animations only), this file keeps the lifecycle.
// The key is the value of useTransitionType(), anything not listed runs the default one.
const transitions = {
    page: defaultTransition,
}

// to choose by layout or route instead of by type, add the rule here (e.g. to.meta.layout === from.meta.layout)
const pickTransition = (to, from, type) => transitions[type] ?? defaultTransition

/**
 * If you need page events, use usePageTransitionEvent
 * To change transitionType > const transitionType = useTransitionType() > transitionType.value = whatever
 */

export default defineNuxtRouteMiddleware((to, from) => {
    const store = useStaticStore('main')

    if (isTransitioning) {
        console.log("BLOCKED: Transition already in progress")
        return abortNavigation()
    }

    // the initial load runs this too, with from === to: the first real navigation ends the first load,
    // before the new page is created, so it already reads false (after the abort check: a blocked navigation doesn't count)
    if (store.isFirstLoad && from.fullPath !== to.fullPath) {
        store.setIsFirstLoad(false)
    }

    const transitionType = useTransitionType()
    const { $scroll, $resize } = useNuxtApp()
    const transition = pickTransition(to, from, transitionType.value)

    const t = {}

    t.css = false
    t.name = transitionType.value
    t.mode = '' // use in-out to give some time to the images to load
    // t.mode = transitionType.value === 'next' ? '' : 'out-in'

    /** ENTER */
    t.onBeforeEnter = (el) => {
        // UNFORTUNATELY THIS TRIGGERS ONLY ON PAGE CHANGE, NOT THE FIRST TIME.
        // SAME LOGIC IN onBeforeMount on layout
        el.classList.add(`page--${to.name}`)
        el.classList.add(`page--enter`)
        transition.beforeEnter(el)
    }

    t.onEnter = async(el, done) => {
        console.log(`%c PAGE:TRANSITION:ENTER [${from.name}=>${to.name}] :START || TYPE: [${transitionType.value}]`, 'background: #8FFE09; color: #222222; padding: 10px 10px 10px 0px;')

        const onComplete = () => {
            console.log(`%c PAGE:TRANSITION:ENTER [${from.name}=>${to.name}] :DONE  || TYPE: [${transitionType.value}]`, 'background: #8FFE09; color: #222222; padding: 10px 10px 10px 0px;')

            // the old page goes first, so whoever measures below doesn't find it
            leaveCb?.()
            leaveCb = null
            keemera.removePage(from.path) // before APP_RESIZE, which measures the final positions

            events.emit(EVENTS.PAGE_TRANSITION_ENTER_END, { to, from, el, tl: enterTl })
            // same payload as the resize plugin: listeners destructure it
            events.emit(EVENTS.APP_RESIZE, { ww: $resize.ww, wh: $resize.wh, small: $resize.small })
            done()

            $scroll.resize()
            $scroll.lenis.start()

            isTransitioning = false // ENABLE TRANSITIONS
        }

        // the page waits for its WebGL objects, while the old one leaves
        const start = performance.now()
        if (to.meta.webgl) await keemera.waitForPage(to.path)

        // the time spent waiting comes off the delay: nothing changes when everything was already loaded
        const transitionTl = transition.enter(el)
        transitionTl.delay(Math.max(0, transitionTl.delay() - (performance.now() - start) / 1000))

        enterTl?.kill()
        enterTl = gsap.timeline()
            .add(transitionTl)
            .call(onComplete) // at the real end of the transition's animation

        keemera.enterPage(to.path, { el, tl: enterTl })

        // EMIT EVENT WITH TL HOOK
        await nextTick() // wait until is mounted or it won't listen the event
        events.emit(EVENTS.PAGE_TRANSITION_ENTER_START, { to, from, el, tl: enterTl })
    }

    /** LEAVE */
    // synchronous on purpose: stop, read and reset the scroll before Vue lays out the new page,
    // or y / scrollTo(0) act on a scroll that already moved (new page shows at the old offset)
    t.onBeforeLeave = (el) => {
        isTransitioning = true // BLOCK TRANSITIONS
        $scroll.lenis.stop()

        const y = $scroll.y
        $scroll.lenis.scrollTo(0, { immediate: true, force: true })

        // the transform below makes fixed children relative to the page: push them back where they were
        const fixedEls = qsa('[data-js="prevent-sticky-jump"]', el).filter((fixedEl) => gsap.getProperty(fixedEl, 'position') === 'fixed')
        fixedEls.forEach((fixedEl) => { gsap.set(fixedEl, { y }) })

        gsap.set(el, { position: 'absolute', top: 0, left: 0, y: -y })
        transition.beforeLeave?.(el) // optional, after the positioning so it finds the page in its final place
    }

    t.onLeave = async(el, done) => {
        console.log(`%c PAGE:TRANSITION:LEAVE [${from.name}=>${to.name}] :START || TYPE: [${transitionType.value}]`, 'background: #222222; color: #8FFE09; padding: 10px 10px 10px 0px;')
        const onComplete = () => {
            console.log(`%c PAGE:TRANSITION:LEAVE [${from.name}=>${to.name}] :DONE  || TYPE: [${transitionType.value}]`, 'background: #222222; color: #8FFE09; padding: 10px 10px 10px 0px;')
            events.emit(EVENTS.PAGE_TRANSITION_LEAVE_END, { to, from, el, tl: leaveTl })
            done()
        }

        leaveTl?.kill()
        leaveTl = gsap.timeline()
            .add(transition.leave(el))
        leaveCb = onComplete // called by the enter's onComplete: the old page stays until the new one is in

        keemera.leavePage(from.path, { el, tl: leaveTl })

        // EMIT EVENT WITH TL HOOK
        await nextTick()
        events.emit(EVENTS.PAGE_TRANSITION_LEAVE_START, { to, from, el, tl: leaveTl })
    }

    from.meta.pageTransition = t
    to.meta.pageTransition = t
})
