# New page

Adds a FOLGORE Nuxt page with `site-max` layout, `useSeo`, `LibraryImage`, and `NuxtLink` navigation.

**Use when:** creating a new route, `app/pages/*.vue` screen, page SEO, or wiring a page into the header nav.

## Checklist

1. Create `app/pages/<name>.vue` — plain JS, 4-space indent, no semicolons (see [AGENTS.md](../../../AGENTS.md)).
2. Wrap content in `.site-max`. Use `.main-grid` when laying out columns. See [tailwind](../styling/tailwind.md) for spacing and text styles.
3. Call `useSeo` in `<script setup>`.
4. Static images: `<LibraryImage src="..." />`. Do not use `NuxtImg`.
5. Link with `<NuxtLink>` from `app/components/Header/index.vue` (or the page). Global transition middleware already runs.
6. The default transition already runs. A different one is a file in `app/middleware/transitions/`; small page extras use `usePageTransitionEvent`. See [page-transitions](../motion/page-transitions.md).
7. First visit has **no** enter transition. First-paint motion belongs in `onMounted` (or Intro), not `PAGE_TRANSITION_ENTER_START`.

## useSeo

```js
useSeo(
    { title: 'About', description: 'Short page description' },
    'About'
)
```

Signature: `useSeo({ title, description, image, imageWidth, imageHeight }, pageTitle, slug)`. Anything left out falls back to the site-wide defaults. `image` is an absolute URL; pass its size too if it isn't 1200x630.

Site identity (the constants at the top of `app/composables/useSeo.js`, imported by `nuxt.config.ts`) and `public/share.jpg` are updated only when bootstrapping a real project — not per page.

## Skeleton

```vue
<script setup>
useSeo(
    { title: 'Page', description: 'Description' },
    'Page'
)
</script>

<template>
    <div class="site-max">
        <div class="pt-100">
            <h1 class="f-h1">Title</h1>
        </div>
    </div>
</template>
```

## Related

- [tailwind](../styling/tailwind.md) — layout / spacing / text styles
- [page-transitions](../motion/page-transitions.md) — enter/leave GSAP
- [new-component](new-component.md) — new components
