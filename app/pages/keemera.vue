<script setup>
import keemera from '@js/webgl/Keemera'
import Logo from '@js/webgl/Logo'
import Picture from '@js/webgl/Picture'

definePageMeta({ webgl: true }) // the page shows only when its objects are there

useSeo({ title: 'Keemera', description: 'Keemera, the three.js library, in FOLGORE: a preloaded logo and pictures loaded in the background.' }, 'Keemera')

const route = useRoute()
const logoRef = ref(null)
const imageLeftRef = ref(null)
const logoMiddleRef = ref(null)
const imageRightRef = ref(null)

let logo

onMounted(async () => {
    await keemera.ready // three.js and the preloaded files
    if (!logoRef.value) return // left meanwhile

    const { store } = keemera

    // preloaded: their files are already there
    logo = new Logo({ store, el: logoRef.value })
    const logoMiddle = new Logo({ store, el: logoMiddleRef.value })

    // they load now, in the background: the page doesn't wait
    const pictureLeft = new Picture({ store, el: imageLeftRef.value })
    const pictureRight = new Picture({ store, el: imageRightRef.value })

    keemera.addToPage(route.path, logo, logoMiddle, pictureLeft, pictureRight)
})

const onClick = () => logo?.spin()
</script>

<template>
  <div class="site-max">
    <div class="pt-100 pb-100">
      <div ref="logoRef" class="w-240 aspect-9/10 sm:w-360"/>
      <button type="button" class="mt-40 mb-40 underline cursor-pointer" @click="onClick">SPIN</button>
      <h1 class="f-h1">Keemera</h1>
      <div class="max-w-550">
        <p class="mb-12">The logo above is preloaded: its model and its matcap load with Keemera, and the page waits for them.</p>
        <p class="mb-12">It turns with the scroll, tilts with the mouse and spins with the button, which calls a method of its class.</p>
        <p class="mb-12">The two pictures below load in the background when the page opens, and the page doesn't wait. Each one is an image in the page, until the WebGL one takes its place. The logo between them uses the same files as the one above.</p>
      </div>
      <div class="mt-40 flex flex-col gap-20 sm:flex-row">
        <div class="w-full aspect-23/25">
          <img ref="imageLeftRef" src="/webgl/keemera-1.jpg" alt="Engraving of a griffin with bat wings and a snake's tail" crossorigin="anonymous" class="h-full object-cover">
        </div>
        <div ref="logoMiddleRef" class="w-full aspect-23/25"/>
        <div class="w-full aspect-23/25">
          <img ref="imageRightRef" src="/webgl/keemera-2.jpg" alt="Engraving of a griffin walking, with a leaf at the end of its tail" crossorigin="anonymous" class="h-full object-cover">
        </div>
      </div>
    </div>
  </div>
</template>
