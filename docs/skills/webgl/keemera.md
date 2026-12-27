# Keemera

How FOLGORE does WebGL: one [Keemera](https://www.npmjs.com/package/@dghez/keemera) instance for the whole site, with objects grouped by page.

**Use when:** adding a 3D object, an image in WebGL or a scene to a page, preloading a model or a texture, or when an object jumps, disappears or stays behind while pages change.

**No `app/assets/js/webgl/` folder?** Keemera was removed from this project: [put it back](remove-keemera.md#put-it-back) first.

## First: read Keemera's own skills

**Before writing any WebGL code, read every `SKILL.md` in `node_modules/@dghez/keemera/skills/`.** Keemera ships them with the package, so they match the installed version, and its README asks to read them first. They explain the library: events, resources, shards, helpers, shaders, custom render, pitfalls. For an option they don't cover, there's `node_modules/@dghez/keemera/README.md`.

This file only explains how FOLGORE uses it. Where the two differ, this one wins:

| Keemera's skills | In FOLGORE |
|---|---|
| `new Keemera()` in the app | already created: import `@js/webgl/Keemera`, the library's instance is `keemera.app` |
| `app.scene.add(obj)` and a `Shepherd` wired to the events | `keemera.addToPage(route.path, obj)` does both |
| Lenis and `app.tick()` on the ticker | already wired, don't add another loop |
| `app.destroy()` on route change | never: the instance lives as long as the site |
| gestures on | off: only the mouse position arrives, from `pointermove` |

Keep `@dghez/keemera` pinned to an exact version, and don't upgrade it unless asked: before 1.0 any release can break the API. After an upgrade, read its skills again.

## Where the code is

| File | What it does |
|------|--------------|
| `app/assets/js/webgl/Keemera.js` | the single instance: preload list, pages, tick, resize. Import this one |
| `app/assets/js/webgl/Page.js` | the objects of one page: a three.js `Group` with a Keemera `Shepherd` inside |
| `app/assets/js/webgl/<Name>/index.js` | one class per object |
| `app/components/Webgl/index.vue` | the canvas, mounted once in `app/layouts/default.vue` |

FOLGORE drives Keemera: the tick comes from `APP_TICK`, the resize from `APP_RESIZE`. With no objects on the page, nothing is drawn. In dev, `window.keemera.pages` shows what every page holds.

## Add an object to a page

If the project still has the demo, `app/pages/keemera.vue` is the working example.

```js
import keemera from '@js/webgl/Keemera'
import Logo from '@js/webgl/Logo'

definePageMeta({ webgl: true }) // the page shows only when its objects are there

const route = useRoute()
const logoRef = ref(null)
let logo

onMounted(async () => {
    await keemera.ready // three.js and the preloaded files
    if (!logoRef.value) return // left meanwhile

    logo = new Logo({ store: keemera.store, el: logoRef.value })
    keemera.addToPage(route.path, logo)
})

const onClick = () => logo?.spin()
```

- The class holds the logic, the component passes what it needs. `addToPage` only records which page the object belongs to.
- The key is `route.path`: `/work/a` and `/work/b` use the same component but are two pages.
- `addToPage` takes anything: a class of ours, a Keemera shard, a plain `Mesh`, or something that isn't 3D and only has an `update`.
- Don't remove objects by hand: the page transition does it, and so does a box that leaves the DOM (`v-if`).
- With `webgl: true` the page **must** call `addToPage`, or it never shows. Leave it out when nothing has to be there from the start.

## Loading

| | Downloads | Does the page wait? |
|---|---|---|
| **Preload**: the `PRELOAD` list in `Keemera.js` | with Keemera, on whatever page you land | with `webgl: true` |
| **With the page**: the object loads its files and has a `ready` promise | when the object is created | with `webgl: true` |
| **In the background**: the object loads its files, no `ready` | when the object is created | never |

- Every visitor downloads the preload: only small files, or the ones used all over the site. A heavy model for one page loads when the page opens.
- There is no time limit: a page with `webgl: true` waits until its files load or fail.

An object starts its own load in the constructor:

```js
constructor({ store, el, src }) {
    super({ store, tracker: el })
    this.#load(store, src).catch(error => console.error(error)) // in the background
    // this.ready = this.#load(store, src) // with the page, which waits for it
}

async #load(store, src) {
    const [file] = await store.resources.load([{ key: src, type: 'texture', path: src, colorSpace: 'SRGBColorSpace' }])
    if (this.#isDestroyed) return // left meanwhile
    // use the file
}
```

If a page has too many heavy files to load at once, call `#load` from a ScrollTrigger with `start: 'top bottom+=100%'` and `once: true`, and kill it in `destroy`.

## An image in WebGL

Keep the real `<img>` in the page: if WebGL or a file fails, it's the fallback, and screen readers and search engines find it.

```html
<div class="w-full aspect-3/4">
  <img ref="imageRef" src="/images/cover.jpg" alt="…" crossorigin="anonymous" class="h-full object-cover">
</div>
```

- The object takes the `<img>` as its `el`: it follows its box, and loads `el.currentSrc || el.src`.
- The `<img>` stays visible until the texture is ready. Then the plane fades in over it and `el.style.opacity = 0` hides it. `destroy` sets it back to `''`.
- `crossorigin="anonymous"` is how three.js asks for images. Without it the browser can ask the server for the same file twice.

## Write a class

Extend what Keemera has: `Tracker` to follow a box, `PlaneBackground` for a plane as big as the box, `Group` for a scene that doesn't follow the HTML.

```js
export default class Logo extends Tracker {
    constructor({ store, el }) {
        super({ store, tracker: el })
        // build the mesh, files from store.resources.get(key)
    }

    update(state) { super.update(state) }
    resize(state) { super.resize(state) }
    enter({ tl }) {} // tl is the transition's timeline, undefined on a cold load
    leave({ tl }) {}
    destroy() { super.destroy() }
}
```

- All the methods are optional.
- `destroy` is for listeners, tweens and textures the class created. Geometries and materials are freed by `Page.js`, files stay in Keemera's cache.
- 1 unit is 1 CSS pixel, with 0,0 in the middle of the screen.

### Where does an animation go?

| It moves | It lives in |
|---|---|
| Only the 3D object (scroll, mouse, reveal) | the class |
| Only the HTML | the component |
| Both together | the component, which animates a value of the object or calls its methods: `tl.to(logo, { progress: 1 })` |

### Complex scenes

One class builds and connects its own parts, and the component adds only that one:

```js
export default class Scene extends Group {
    #shepherd = new Shepherd()

    constructor({ store }) {
        super()
        const floor = new Floor({ store })
        const car = new Car({ store, floor })

        this.add(floor, car)
        this.#shepherd.add(floor, car)
    }

    update(state) { this.#shepherd.update(state) }
    resize(state) { this.#shepherd.resize(state) }
    destroy() { this.#shepherd.destroy() }
}
```

There is one camera, set to follow the HTML: a scene with its own moving camera needs `setRenderFunction` and isn't covered here.

## On touch: the canvas scrolls with the page

A finger also moves the page between two frames. A fixed canvas waits for the next one, and the objects trail behind their boxes. So on touch the canvas scrolls with the page, and `Keemera.js` brings it back over the screen on every tick. It's Lusion's technique: [WebGL-Scroll-Sync](https://github.com/lusionltd/WebGL-Scroll-Sync). On desktop Lenis moves the page in the same frame as the render, and the canvas stays fixed.

Objects don't notice: 0,0 is still the middle of the screen, and `state.height` its height. But the canvas is taller than the screen, by 10% above and 10% below, or a fast scroll would show its edges. If they still show on a real phone, raise `TOUCH_PADDING` in `Keemera.js`. What to know:

- **Render targets** take their size from `gl.getDrawingBufferSize()`, not from `state.width` and `state.height`. `uniforms.resolution` already has the height of the canvas.
- **A raycast from the mouse** needs its `y` on the canvas: `mouse.static.y * height / uniforms.resolution.value.y`.
- **A new layout** with `<Webgl />` needs a `relative` root on touch, as in `default.vue`.

**To check the sync**, put `outline outline-debug` on the boxes and flick hard on a real phone: emulated touch doesn't scroll like a finger. A picture fills its box, so any gap from the line is lag. Put the outline on the wrapper, not on the `<img>`, which is hidden once the WebGL one is ready. Use an outline, not a border, which takes up space in the layout.

**Before changing it**, read the `canvas-scroll` skill (SUBSTRATO) if you have it, for the reasons and the measurements. It's already done in `Keemera.js`: don't add it again. Where the two differ, this file wins: here the canvas is in `dvh`, because the page scrolls inside a wrapper and the browser bars stay put.

**A scene that must stay still on the screen**, such as a background, shakes on this canvas. If the site has one, go back to the fixed canvas: take the `has-not-hover:` classes out of `<Webgl />`, and the line that calls `#fitCanvas` out of `#listen` in `Keemera.js`.

## Page transitions

`page-transition.global.js` calls `leavePage`, `waitForPage`, `enterPage` and `removePage`. On a cold load `<LibraryIntro />` calls `waitForPage` and `enterPage`: that's the part each project rewrites.

- While pages change, the canvas takes the opacity of the HTML page and the objects take its `x` and `y`. Any transition made of those works as it is.
- A transition with scale, clip-path or two pages overlapping needs `enter({ tl })` and `leave({ tl })` in the objects.
- `keemera.removePage(path, { keep: true })` takes the page out of the scene without destroying it, and `keemera.getPage(path)` finds it when you come back. Not for objects that follow a box: `Tracker` can't change its element, and the old one is gone.

## Traps

1. **Don't remove objects in `onUnmounted`.** Vue unmounts the old page when it starts to leave, not when it's gone: the object would vanish at the first frame of the fade.
2. **The scroll jumps to 0 when a page leaves.** In a class, use the position on screen (`this.position.y / state.height`: 0 in the middle, ±0.5 at the edges), not the scroll. In a component, kill its ScrollTriggers in `onBeforeUnmount`.
3. **On touch the scroll is inside `[data-mobile-scroll]`**, where an `IntersectionObserver` `rootMargin` has no effect. Use ScrollTrigger to know when a box is near.
4. **After each `await`, check you still exist**: `if (!logoRef.value) return` in the component, a flag set by `destroy` in the class.
5. **Files are shared.** Clone a model before adding it, or a second object takes it from the first. Clone a texture before changing its crop.
6. **The canvas is above the page and below the header.** It can't go behind: `body` paints its own background. So page text can't sit on top of an object.
7. **One missing file in the preload stops Keemera.** The console names it and the site goes on without 3D, the same as in a browser without WebGL. `keemera.ready` then stays pending, so nothing that needs it runs.
8. **`three` stays below 0.188** until `postprocessing`, which Keemera's shards need, supports it.

## Related

- [remove-keemera](remove-keemera.md): take out the demo or all of Keemera, and put it back
- [page-transitions](../motion/page-transitions.md): the middleware and the transition files
- [gsap-lenis](../motion/gsap-lenis.md): `APP_TICK`, ScrollTrigger, the touch wrapper
- [new-page](../app/new-page.md): page wiring
