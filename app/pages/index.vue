<script setup>
const STACK = ['Lenis', 'GSAP', 'Tailwind 4', 'Pinia', 'Nuxt 4']
</script>

<template>
  <div class="w-full">
    <div class="relative flex flex-col w-full min-h-[calc(var(--vh,1vh)*100)] overflow-hidden">
      <LogoMark class="absolute text-blue-deep max-w-none top-[-17.7rem] left-[39%] w-[94%] max-sm:left-[-10%] max-sm:w-[190%]" />

      <div class="site-max relative flex flex-col grow pt-100 sm:pt-156">
        <h1><Logo /></h1>
        <div class="flex max-sm:flex-col max-sm:mt-auto max-sm:pt-60 sm:justify-between gap-28 sm:gap-50 sm:mt-47 sm:ml-[21%] pb-50 sm:pb-16">
          <p class="f-h2">Yet another<br> Nuxt starter,<br> but this one hits</p>
          <div class="sm:w-396 sm:shrink-0">
            <p class="text-17 sm:text-22 leading-[1.45]">Nuxt 4 starter for animation-heavy sites: Lenis, GSAP, Tailwind 4, page transitions.</p>
            <a :href="REPO_URL" target="_blank" rel="noopener" class="group inline-block mt-22 sm:mt-27 text-17 sm:text-22 font-medium">
              <!-- the clip is on the inner element, so it doesn't cut the focus outline -->
              <span class="flex items-center h-50 sm:h-58 px-30 sm:px-35 bg-lime text-navy transition-colors duration-300 has-hover:group-hover:bg-white [clip-path:polygon(1.4rem_0,100%_0,calc(100%-1.4rem)_100%,0_100%)]">Use this starter</span>
            </a>
          </div>
        </div>
      </div>

      <ul class="site-max relative flex items-center justify-between h-76 pt-16 sm:h-133 sm:pt-35 bg-lime text-navy font-display text-14 sm:text-40 [clip-path:polygon(0_1.6rem,100%_0,100%_100%,0_100%)] sm:[clip-path:polygon(0_3.5rem,100%_0,100%_100%,0_100%)]">
        <li v-for="name in STACK" :key="name">{{ name }}</li>
      </ul>
    </div>

    <Features />
  </div>
</template>
