# Tailwind and CSS

How FOLGORE is styled: Tailwind utilities first, on a fluid scale, with the shared values in `variables.css`.

**Use when:** writing Tailwind classes or CSS: spacing, sizes, text styles, colors, breakpoints, grid, hover, states, viewport height.

## Why Tailwind over custom CSS

- Styles live in the component: delete it and its CSS goes too.
- The layout is fluid and class numbers are design units, so a Figma value is the class number: 60px is `mb-60`.
- No class names to invent, and no specificity to fight.

## Fluid scale

`1rem` is 10 design px. The root font size follows the viewport, so everything in `rem` scales with it (`main.css`):

```css
font-size: clamp(1px, calc(10 * (100vw / var(--size))), 14px);
```

`--size` is the width of the design: `390` on mobile, `1500` from `sm` (`variables.css`). Use `rem`, not `px`.

`--spacing` is `0.1rem`, so utility numbers are design px, **not** Tailwind's usual 4px steps:

| Class | Meaning |
|-------|---------|
| `pt-100` | `10rem` padding-top |
| `h-70` | `7rem` height |
| `max-w-200` | `20rem` max-width |
| `text-14` | `1.4rem` font-size, whole numbers only |

Named sizes (`max-w-md`, `rounded-lg`, `text-sm`) are made for a 16px root and come out small here: use numbers, or `rounded-[2rem]` where numbers don't exist.

## Where a value goes

**`variables.css` is the source.** Colors, fonts and any other value used over and over are declared there once, and reused everywhere, `tailwind.css` included:

```css
/* variables.css */
--color-grey: #555;

/* tailwind.css, in @theme: turns it into bg-grey, text-grey, border-grey */
--color-grey: var(--color-grey);
```

No hex values in templates or components: add the variable first.

**Spacing, margins and sizes are not variables.** Write them inline with Tailwind (`mb-60`, `w-255`), even when a number repeats. The exceptions are the layout ones that change with the breakpoint, already there: `--container-padding` and `--grid-gutter` (`gap-y-(--grid-gutter)`).

## Where a style goes

1. A utility in the template.
2. A state toggled by JS is still a utility: `in-[.is--open]:opacity-100`.
3. A value known at runtime: `:style`, or a CSS variable set there and read with `bg-(--work-background)`.
4. A text style: an `f-*` class (below).
5. Repeated markup: a component.
6. What utilities can't do (keyframes, complex pseudo-elements, `:deep()`, print, one state that changes many children): a small `<style scoped>`. `@apply` only in here.

```vue
<style scoped>
@reference "~/assets/css/tailwind.css";

.card__media {
    @variant sm {
        /* desktop */
    }
}
</style>
```

## Text styles: `f-*`

`f-` stands for font. The classes live in `typography.css`, always with this prefix, and go on any tag: `<div class="f-h1">`, `<h2 class="f-h1">`. The tag is for semantics, the class for the look, and the class wins.

- Text uses an `f-*` class, not a stack of `text-* leading-* tracking-*`.
- They win over utilities too: `f-h1 text-20` stays at the size of `f-h1`. A size per breakpoint goes inside the class, with `@variant sm`.
- Line heights have no unit (`1.3`, not `1.3em`): with a unit, children inherit a fixed length and bigger text overlaps.

## Breakpoints

Mobile first, then the variant: `mb-40 sm:mb-60`.

- **`sm` (650px) is where mobile becomes desktop**: `--size`, `.main-grid` and `$resize.small` all switch there. If a project moves it, move the three together, or some widths get the mobile scale on the desktop grid.
- The others are for adjustments in between. They are in `tailwind.css`: `2xs` 375, `xs` 415, `md` 769, `lg` 1100, `xl` 1280, `2xl` 1536, `3xl` 2001, `4xl` 2101. Not Tailwind's defaults.
- Also there: `max-sm`, `max-4xl`, `landscape`, `portrait`, `portrait-large`, `has-hover`, `has-not-hover`, `has-hover-l`.

`has-hover` is only a media query, so a hover needs both: `has-hover:hover:opacity-50`, `has-hover:group-hover:opacity-50`.

## Layout

From `main.css`:

- `.site-max`: full width with the side padding (`--container-padding`). It's the page container.
- `.main-grid`: 6 columns on mobile, 12 from `sm`. Children span both: `col-span-6 sm:col-span-4`.

`app/layouts/default.vue` sets `--vh` on `APP_RESIZE`: a full height is `h-[calc(100*var(--vh))]`, not `h-screen`.

## Check that the class exists

A class Tailwind doesn't know fails silently: no error, no style. Before using one, be sure it's in Tailwind or in `tailwind.css`. If in doubt, inspect the element: the class must have a rule.

| Doesn't exist | Use |
|---------------|-----|
| `l-0`, `t-0` | `left-0`, `top-0` |
| `rounded-20` | `rounded-[2rem]` |
| `text-14/20` | `text-14 leading-20` |
| `tracking-1` | `tracking-[0.01em]` |
| `bg-purple`, or any color not in the theme | add it to `variables.css` and `tailwind.css` |
| `` `mb-${n}` ``, or any class built in JS | the full class name, or `:style` |

A class that exists can still do nothing: CSS outside a layer wins over utilities. That's `.f-*`, `.site-max`, `.main-grid` and `img { width: 100% }`. So `w-200` on an `<img>` is ignored (size its wrapper), and so is `hidden` on a `.main-grid` (wrap it).

## With GSAP

- No `translate-*`, `scale-*` or `rotate-*` on an element GSAP moves. GSAP turns them into its own inline transform: `-translate-y-full` becomes a fixed length, wrong after a resize. Use `yPercent: -100`, or animate a wrapper.
- No `transition-*` on a property GSAP animates: the two fight.

## Related

- [new-page](../app/new-page.md): pages using these classes
- [new-component](../app/new-component.md): components using these classes
- [gsap-lenis](../motion/gsap-lenis.md): animations
