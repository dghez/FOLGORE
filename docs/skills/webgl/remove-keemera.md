# Remove Keemera

Takes the WebGL code out of a project started from FOLGORE: only the demo, or all of Keemera. The skills always stay, so it can be [put back](#put-it-back) when needed.

**Use when:** starting a new project, when a project doesn't need WebGL or three.js, to take out the `/keemera` demo page, or to put Keemera back in a project that removed it.

## Before starting

1. **Choose the case.** If the user didn't say it, ask: it's the only decision here.

   | The project | Do |
   |---|---|
   | Uses WebGL, now or later | [Demo only](#demo-only) |
   | Doesn't use WebGL | [Everything](#everything) |

2. **Check that nothing else uses it.** These should list only the files named below:

   ```bash
   ls app/assets/js/webgl public/webgl
   grep -rnE "@js/webgl|@dghez/keemera|postprocessing|webgl: true|from 'three" app
   ```

   If the project has its own objects, or its own files in there, stop and tell the user before deleting them.

## Demo only

The integration stays and is ready for the project's own objects.

1. Delete:
   - `app/pages/keemera.vue`
   - `app/assets/js/webgl/Logo/` and `app/assets/js/webgl/Picture/`
   - `public/webgl/`: `logo.glb`, `matcap-gold.jpg`, `keemera-1.jpg`, `keemera-2.jpg`
2. In `app/assets/js/webgl/Keemera.js`, empty the list and keep its comment: `const PRELOAD = []`
3. In `app/components/Header/index.vue`, remove the link to `/keemera`.
4. In `AGENTS.md`, remove the last sentence of the WebGL section, the one about the demo page.
5. In `README.md`, remove the "New project" section.

Then [check](#check).

## Everything

1. Delete what is still there:
   - `app/pages/keemera.vue`
   - `app/assets/js/webgl/`
   - `app/components/Webgl/`
   - `public/webgl/`
2. Remove the packages:

   ```bash
   pnpm remove @dghez/keemera three postprocessing
   ```

3. Take these out:

   | File | What goes |
   |---|---|
   | `app/components/Header/index.vue` | the link to `/keemera` |
   | `app/layouts/default.vue` | `<Webgl />`, and the class on the root `<div>` |
   | `nuxt.config.ts` | `vite.optimizeDeps` with its comment |
   | `app/components/Library/Intro/index.vue` | everything about Keemera, see below |
   | `app/middleware/page-transition.global.js` | the import, the four `keemera.*` calls and the wait, see below |

   The script of the intro waits only for the fonts again. If the project already changed it, take out only the Keemera lines:

   ```js
   import { gsap } from 'gsap'

   const rootRef = ref(null)

   onMounted(async() => {
       await document.fonts.ready
       gsap.to(rootRef.value, { duration: 0.1, autoAlpha: 0 })
   })
   ```

   In the middleware, remove the lines with `keemera.removePage`, `keemera.enterPage` and `keemera.leavePage`. In `onEnter`, everything from the comment `the page waits for its WebGL objects` to `.call(onComplete)` becomes:

   ```js
   enterTl?.kill()
   enterTl = gsap.timeline()
       .add(transition.enter(el))
       .call(onComplete) // at the real end of the transition's animation
   ```

4. In `README.md`, remove the "New project" section.
5. In `AGENTS.md`, replace the whole WebGL section with this:

   ```md
   ### WebGL

   Removed from this project. To add it, first put Keemera back: [remove-keemera](docs/skills/webgl/remove-keemera.md#put-it-back).
   ```

Leave everything in `docs/skills/` as it is, and the `webgl/` table in `AGENTS.md`: that's how an agent finds the way back.

Then [check](#check).

## Check

**Demo only**: this finds nothing.

```bash
grep -rnE "webgl/(Logo|Picture)|['\"]/keemera['\"]|logo\.glb|matcap-gold" app
```

**Everything**: this finds only the commented event names in `app/assets/js/events/index.js`.

```bash
grep -rniE "keemera|webgl|postprocessing|from 'three" . --exclude-dir={node_modules,.nuxt,.output,dist,.git,docs} --exclude={AGENTS.md,CHANGELOG.md,BACKLOG.md}
```

**Both**:

- `pnpm generate` ends without errors, and `pnpm exec eslint app` finds nothing new.
- In the browser: a cold load, then a few navigations back and forth, one from a scrolled page. The intro lifts, the pages change, the console has no errors.

`CHANGELOG.md` and `BACKLOG.md` tell the story of the starter and can stay.

## Put it back

**If the removal is a commit of its own**, `git revert` it. That's why it's worth proposing one after a removal.

**Otherwise**, take the code from FOLGORE, in a temporary folder outside the project:

```bash
git clone --depth 1 git@github.com:dghez/FOLGORE.git <temporary folder>
```

1. Copy the folders and the page listed in step 1 of [Everything](#everything).
2. Copy `docs/skills/webgl/` too: the skills must match the code.
3. Install the exact versions in FOLGORE's `package.json`:

   ```bash
   pnpm add -E @dghez/keemera@<version> three@<version> postprocessing@<version>
   ```

4. Put back what the table in step 3 took out, and the WebGL section of `AGENTS.md`, reading them from FOLGORE's files. Don't copy the whole files: the project has changed its own.
5. Open `/keemera`: the two gold logos and the two pictures show, and stay in place while scrolling and changing page.
6. Do [Demo only](#demo-only).

Then read [keemera](keemera.md) to add the project's own objects.

## Related

- [keemera](keemera.md): how the integration works
- [page-transitions](../motion/page-transitions.md): the middleware
