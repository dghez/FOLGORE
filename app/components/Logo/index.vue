<script setup>
import { gsap } from 'gsap'

const { isFirstLoad } = useStaticStore('main')
const { $device } = useNuxtApp()

const props = defineProps({
    animated: {
        type: Boolean,
        default: true
    }
})

// every letter is cut on the same line: top and bottom slide apart when struck. The first one is the bolt
const LETTERS = [
    { top: 'M32 0L124 0L110.5 25L63.5 25L59.08 42L101.08 42L95.35 47.5L10.02 47.5Z', bottom: 'M95.87 47L-13.52 152L29.76 74L-2.24 74L10.25 47L95.87 47Z' },
    { top: 'M148 0L212 0L222.36 14L213.65 47.5L179.65 47.5L185.43 25.25L185.25 25L161.75 25L161.43 25.25L155.65 47.5L121.65 47.5L130.36 14Z', bottom: 'M213.78 47L203.64 86L186 100L122 100L111.64 86L121.78 47L155.78 47L148.57 74.75L148.75 75L172.25 75L172.57 74.75L179.78 47L213.78 47Z' },
    { top: 'M234 0L268 0L255.65 47.5L221.65 47.5Z', bottom: 'M255.78 47L248.5 75L295.46 75L288.96 100L208 100L221.78 47L255.78 47Z' },
    { top: 'M336.96 0L400.96 0L411.32 14L406.12 34L372.12 34L374.46 25L350.46 25L344.61 47.5L310.61 47.5L319.32 14Z', bottom: 'M344.74 47L337.46 75L361.46 75L362.63 70.5L348.71 70.5L354.56 48L402.48 48L392.6 86L374.96 100L310.96 100L300.6 86L310.74 47L344.74 47Z' },
    { top: 'M436.96 0L500.96 0L511.32 14L502.61 47.5L468.61 47.5L474.39 25.25L474.21 25L450.71 25L450.39 25.25L444.61 47.5L410.61 47.5L419.32 14Z', bottom: 'M502.74 47L492.6 86L474.96 100L410.96 100L400.6 86L410.74 47L444.74 47L437.52 74.75L437.71 75L461.21 75L461.52 74.75L468.74 47L502.74 47Z' },
    { top: 'M522.96 0L600.96 0L611.32 14L604.14 41.6L598.06 47.5L510.61 47.5ZM550.46 25L546.89 38.75L570.89 38.75L574.46 25Z', bottom: 'M598.58 47L592.91 52.5L599.13 60.9L588.96 100L554.96 100L564.39 63.75L540.39 63.75L530.96 100L496.96 100L510.74 47L598.58 47Z' },
    { top: 'M622.96 0L709.44 0L702.94 25L650.46 25L647.21 37.5L691.04 37.5L688.44 47.5L610.61 47.5Z', bottom: 'M688.57 47L684.54 62.5L640.71 62.5L637.46 75L689.94 75L683.44 100L596.96 100L610.74 47L688.57 47Z' },
]
const SHIFT = 7.5 // svg units, how far the halves sit from each other when struck
const SLANT = 0.26 // same slant as the letters, so the bolt falls along its own axis

const el = ref(null)
let tl, bolt, tops, bottoms

const isReduced = () => $device.features.reducedMotion.matches

// 1. the bolt falls 2. the letters land struck 3. they snap back together
const createStrike = () => {
    const impact = 0.22

    tl = gsap.timeline({ paused: true })
        .fromTo(bolt, { x: 220 * SLANT, y: -220, autoAlpha: 0 }, { duration: impact, x: 0, y: 0, autoAlpha: 1, ease: 'power4.in' }, 0)
        .fromTo(tops.slice(1), { x: 60, autoAlpha: 0 }, { duration: 0.14, x: SHIFT, autoAlpha: 1, stagger: 0.025, ease: 'power3.out' }, impact)
        .fromTo(bottoms.slice(1), { x: -60, autoAlpha: 0 }, { duration: 0.14, x: -SHIFT, autoAlpha: 1, stagger: 0.025, ease: 'power3.out' }, impact)
        .set(tops[0], { x: SHIFT }, impact)
        .set(bottoms[0], { x: -SHIFT }, impact)
        .to([...tops, ...bottoms], { duration: 0.5, x: 0, ease: 'expo-hard' }, impact + 0.5)
}

const setStruck = (isStruck) => {
    if (!props.animated || !$device.features.hasMouse || isReduced() || tl?.isActive()) return

    gsap.to(tops, { duration: 0.3, x: isStruck ? SHIFT : 0, ease: 'expo-hard', overwrite: 'auto' })
    gsap.to(bottoms, { duration: 0.3, x: isStruck ? -SHIFT : 0, ease: 'expo-hard', overwrite: 'auto' })
}

onMounted(async() => {
    bolt = el.value.querySelector('.js-bolt')
    tops = [...el.value.querySelectorAll('.js-top')]
    bottoms = [...el.value.querySelectorAll('.js-bottom')]

    if (!props.animated || isReduced()) return

    createStrike()
    await document.fonts.ready // same wait as LibraryIntro, which covers the page until then
    gsap.delayedCall(isFirstLoad ? 0.2 : 0.6, () => tl?.play()) // on navigation the page fades in first
})

// break apart while the page fades out. Not on PAGE_TRANSITION_LEAVE_START: it fires after the page is unmounted,
// when its listeners are already gone. The DOM stays until the transition ends, so the tweens can still run
onBeforeUnmount(() => {
    tl?.progress(1).kill()
    tl = null

    if (!tops || !props.animated || isReduced()) return

    const config = { duration: 0.35, delay: 0.1, ease: 'power3.in', overwrite: true }
    gsap.to(tops, { x: 60, ...config })
    gsap.to(bottoms, { x: -60, ...config })
})
</script>

<template>
  <svg
    ref="el"
    viewBox="-13.52 0 722.96 152"
    role="img"
    aria-label="FOLGORE"
    class="block w-full h-auto overflow-visible"
    @mouseenter="setStruck(true)"
    @mouseleave="setStruck(false)"
  >
    <g
      v-for="(letter, i) in LETTERS"
      :key="i"
      :class="i === 0 ? 'js-bolt fill-lime' : 'fill-current'"
    >
      <path class="js-top" :d="letter.top" />
      <path class="js-bottom" :d="letter.bottom" />
    </g>
  </svg>
</template>
