<script setup>
// data-allow-mismatch: on touch Lenis adds its class to the wrapper before the hydration
</script>

<template>
  <div class="has-not-hover:fixed has-not-hover:inset-0 has-not-hover:overflow-y-auto" data-mobile-scroll data-allow-mismatch="class">
    <div class="app-wrapper">
      <div data-mobile-scroll-content>
        <NuxtLayout>
          <NuxtPage/>
        </NuxtLayout>
      </div>
    </div>
  </div>
</template>
