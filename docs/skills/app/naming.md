# Naming

How files, components, refs and stores are named in FOLGORE.

**Use when:** creating or renaming a component, page, composable, plugin or store, and when declaring a `ref`.

## Files

| What | Form | Example |
|------|------|---------|
| Component | PascalCase folder with `index.vue`, grouped by feature | `SinglePage/Image/index.vue` → `<SinglePageImage />` |
| Page, layout, middleware | kebab-case: a page's name is its URL | `design-system.vue` |
| Transition | kebab-case, named after the animation | `transitions/default.js` |
| Composable | camelCase, starts with `use` | `useSeo.js` |
| Plugin | camelCase, named after what it provides or does | `resize.js`, `disableScrollRestoration.js` |

## Refs

A ref to an element or a component ends in `Ref`, and the root of the component is `rootRef`:

```vue
<script setup>
const rootRef = ref(null)
const imageRef = ref(null)
const isLoaded = ref(false)
</script>

<template>
    <figure ref="rootRef">
        <img ref="imageRef">
    </figure>
</template>
```

- Refs that hold a value don't take the suffix: `isLoaded`, `items`.
- In a `v-for` the name is plural: `itemsRef`.

`Ref` tells the element apart from the data: `imageRef` is the `<img>`, `image` is the object from the CMS.

## Stores

`use<Name>Store`, with the id in lower case. Every value has its setter, `set` plus the full name:

```js
export const useMainStore = defineStore('main', () => {
    const isDebug = ref(false)
    const setIsDebug = (v) => (isDebug.value = v)

    return { isDebug, setIsDebug }
})
```

## Related

- [new-component](new-component.md): folders and tags
- [new-store](new-store.md): registering a store
- [event-bus](event-bus.md): event names
- [tailwind](../styling/tailwind.md): `f-*` text styles, variables
