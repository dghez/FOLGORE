import { gsap } from 'gsap'
import events, { EVENTS } from '@js/events'

export default defineNuxtPlugin((nuxtApp) => {
    const { $scroll } = nuxtApp

    const tick = (time) => {
        // read on every tick: lenis is recreated when the device switches between mouse and touch
        const { lenis } = $scroll

        events.emit(EVENTS.APP_TICK, {
            y: lenis.scroll,
            time,
            ratio: gsap.ticker.deltaRatio(60),
            force: lenis.scroll - lenis.targetScroll
        })
    }

    gsap.ticker.add(tick)

    return {
        provide: {}
    }
})
