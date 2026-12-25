<script setup>
import keemera from '@js/webgl/Keemera'

const rootRef = ref(null)
const canvasRef = ref(null)

let frame

onMounted(() => {
    // after the first paint: three.js never delays the page
    frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
            keemera.mount({ wrapper: rootRef.value, canvas: canvasRef.value })
        })
    })
})

onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    keemera.unmount()
})
</script>

<template>
  <div ref="rootRef" class="fixed inset-0 pointer-events-none" aria-hidden="true">
    <canvas ref="canvasRef" class="block"/>
  </div>
</template>
