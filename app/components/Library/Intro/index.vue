<script setup>
import { gsap } from 'gsap'

const rootRef = ref(null)
onMounted(async() => {
    await document.fonts.ready
    gsap.to(rootRef.value, { duration: 0.1, autoAlpha: 0 })

})
</script>

<template>
  <div ref="rootRef" class="fixed inset-0 bg-black z-100"/>
</template>
