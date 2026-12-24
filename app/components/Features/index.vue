<script setup>
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const { $device } = useNuxtApp()

const FEATURES = [
    { title: 'Smooth scroll', text: 'Lenis runs on the GSAP ticker and stays in sync with ScrollTrigger.' },
    { title: 'Page transitions', text: 'Every route change is a GSAP timeline, and each page can add its own tweens to it.' },
    { title: 'Event bus', text: 'One emitter for tick, resize and scroll. Priorities decide who runs first.' },
    { title: 'Fluid scale', text: 'Rem follows the viewport, so the numbers in the design go straight into the classes.' },
    { title: 'SEO defaults', text: 'Title, description, share image and sitemap are set once. Pages override only what they need.' },
    { title: 'Static output', text: 'Every route is prerendered. Put the files on any host, no server to run.' },
]

const el = ref(null)
let ctx

onMounted(() => {
    if ($device.features.reducedMotion.matches) return

    ctx = gsap.context(() => {
        const rows = gsap.utils.toArray('.js-row')
        gsap.set(rows, { x: 60, autoAlpha: 0 })

        ScrollTrigger.batch(rows, {
            start: 'top 90%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { duration: 0.5, x: 0, autoAlpha: 1, stagger: 0.06, ease: 'expo-hard' })
        })
    }, el.value)
})

// kill and not revert, or the rows would jump while the page fades out
onUnmounted(() => ctx?.kill())
</script>

<template>
  <section ref="el" class="site-max relative overflow-hidden pt-80 pb-60 sm:pt-160 sm:pb-140">
    <h2 class="f-h1 mb-40 sm:mb-80">What's in<br> the box</h2>
    <ul>
      <li
        v-for="{ title, text } in FEATURES"
        :key="title"
        class="js-row main-grid gap-y-8 items-baseline py-24 sm:py-34 border-t-2 border-white/25"
      >
        <h3 class="f-h2 col-span-full sm:col-span-7">{{ title }}</h3>
        <p class="col-span-full sm:col-span-5 text-17 sm:text-22 leading-[1.45] sm:max-w-480">{{ text }}</p>
      </li>
    </ul>
  </section>
</template>
