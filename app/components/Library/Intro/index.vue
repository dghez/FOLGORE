<script setup>
import { gsap } from 'gsap'
import keemera from '@js/webgl/Keemera'

const route = useRoute()
const rootRef = ref(null)

onMounted(async() => {
    await Promise.all([
        document.fonts.ready,
        route.meta.webgl && keemera.waitForPage(route.path),
    ])

    // enter events don't run on a cold load: the first page enters here
    keemera.enterPage(route.path)
    gsap.to(rootRef.value, { duration: 0.1, autoAlpha: 0 })
})
</script>

<template>
  <div ref="rootRef" class="fixed inset-0 bg-black z-100"/>
</template>
