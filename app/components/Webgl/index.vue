<script setup>
// On touch the canvas scrolls with the page, or its objects would trail behind their boxes (see Keemera.js).
// The outer box is as tall as the page and cuts the canvas where it ends, or the canvas would make the page longer.
// It needs a `relative` parent as tall as the page: the root of the layout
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
  <div class="fixed inset-0 has-not-hover:absolute has-not-hover:min-h-dvh has-not-hover:overflow-hidden pointer-events-none" aria-hidden="true">
    <div ref="rootRef" class="h-full has-not-hover:h-dvh">
      <canvas ref="canvasRef" class="block"/>
    </div>
  </div>
</template>
