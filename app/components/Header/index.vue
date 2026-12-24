<template>
  <header class="site-max absolute top-0 inset-x-0 z-1 flex items-center justify-between h-70 sm:h-116 text-15 sm:text-20 font-medium">
    <nav class="flex items-center gap-18 sm:gap-34">
      <NuxtLink to="/" aria-label="FOLGORE, home" class="text-lime">
        <LogoMark class="w-28 sm:w-46" />
      </NuxtLink>
      <NuxtLink to="/">Home</NuxtLink>
      <NuxtLink to="/second">Second</NuxtLink>
    </nav>
    <div class="flex items-center gap-18 sm:gap-34">
      <a :href="`${REPO_URL}/blob/main/CHANGELOG.md`" target="_blank" rel="noopener">Changelog</a>
      <a :href="REPO_URL" target="_blank" rel="noopener">GitHub</a>
    </div>
  </header>
</template>
