import { gsap } from 'gsap'
import { PlaneBackground } from '@dghez/keemera/shards'
import { uvCover } from '@dghez/keemera/helpers'

/**
 * Draws an <img> of the page in WebGL, in the same place and with the same crop as object-fit: cover.
 * The <img> stays visible until the WebGL one is ready: if something goes wrong, it's the fallback.
 * It loads in the background as soon as it's created: the page doesn't wait for it.
 * The <img> needs crossorigin="anonymous", as three.js asks for it that way: the browser then downloads it once.
 */
export default class Picture extends PlaneBackground {
    #image
    #texture = null
    #size = { w: 0, h: 0 }
    #isDestroyed = false

    constructor({ store, el }) {
        super({ store, tracker: el, preventUpdateScale: false })

        this.#image = el

        this.material.transparent = true
        this.material.opacity = 0
        this.mesh.visible = false

        this.#load(store).catch(error => console.error(error))
    }

    async #load({ resources }) {
        const src = this.#image.currentSrc || this.#image.src
        const [file] = await resources.load([
            { key: src, type: 'texture', path: src, colorSpace: 'SRGBColorSpace', preventInit: true },
        ])
        if (this.#isDestroyed) return

        // a clone: the file is shared, and the crop belongs to this box
        this.#texture = file.clone()
        this.#cover()

        this.material.map = this.#texture
        this.material.needsUpdate = true

        this.mesh.visible = true

        // fades in over the image, then hides it. With opacity, so screen readers still find it
        gsap.to(this.material, {
            duration: 0.6,
            opacity: 1,
            ease: 'power1.out',
            onComplete: () => { this.#image.style.opacity = 0 },
        })
    }

    // only when the size changes: uvCover sends the texture to the GPU again
    #cover() {
        const { w, h } = this.trackSize
        if (!this.#texture || !w || !h || (w === this.#size.w && h === this.#size.h)) return

        this.#size.w = w
        this.#size.h = h
        uvCover(this.#texture, [w, h])
    }

    resize() {
        super.resize()
        this.#cover()
    }

    destroy() {
        super.destroy()
        this.#isDestroyed = true

        gsap.killTweensOf(this.material)
        this.#image.style.opacity = ''
        this.#texture?.dispose()
    }
}
