<script setup>
// -bottom-[2px]: Android Chrome treats a scroller exactly as big as the screen as the page itself, and scrolls the browser
// bar away with it, even with html and body locked. 2px more and it doesn't match. overscroll-none: at its ends the scroll
// doesn't pass to the page
// data-allow-mismatch: on touch Lenis adds its class to the wrapper before the hydration
</script>

<template>
  <div class="has-not-hover:fixed has-not-hover:inset-0 has-not-hover:-bottom-[2px] has-not-hover:overflow-y-auto has-not-hover:overscroll-none" data-mobile-scroll data-allow-mismatch="class">
    <div class="app-wrapper">
      <div data-mobile-scroll-content>
        <NuxtLayout>
          <NuxtPage/>
        </NuxtLayout>
      </div>
    </div>
  </div>
</template>
