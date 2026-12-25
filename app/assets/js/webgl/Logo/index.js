import { gsap } from 'gsap'
import { Group, MeshMatcapMaterial } from 'three'
import { FitModel, Tracker } from '@dghez/keemera/shards'

const SCROLL_TURN = Math.PI * 0.9 // from the middle of the screen to one screen away
const MOUSE_TILT = 0.35

/**
 * The F of the logo, in gold. Its files are in the PRELOAD list of Keemera.js.
 */
export default class Logo extends Tracker {
    #reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    #pivot = new Group()
    #model
    #turns = 0

    turn = 0 // whole turns, animated by spin()

    constructor({ store, el }) {
        super({ store, tracker: el })

        const { resources } = store
        const material = new MeshMatcapMaterial({ matcap: resources.get('matcap-gold') })

        // a clone: the file is shared, a second logo would take the model from the first
        const model = resources.get('logo').scene.clone()
        model.traverse((child) => { if (child.isMesh) child.material = material })

        this.#model = new FitModel({ model })
        this.#pivot.add(this.#model)
        this.add(this.#pivot)

        this.#fit()
    }

    #fit() {
        const { w, h } = this.trackSize
        if (w && h) this.#model.fit(w, h)
    }

    spin() {
        if (this.#reducedMotion.matches) return

        this.#turns++
        gsap.to(this, { duration: 1.6, turn: this.#turns, ease: 'expo.out', overwrite: true })
    }

    update({ height, mouse }) {
        super.update()

        const isStill = this.#reducedMotion.matches

        // the position on screen, not the scroll: the scroll jumps to 0 when the page leaves
        const y = isStill ? 0 : this.position.y / height
        const tilt = isStill ? 0 : MOUSE_TILT

        this.#pivot.rotation.x = -mouse.smoother.y * tilt
        this.#pivot.rotation.y = y * SCROLL_TURN + mouse.smoother.x * tilt + this.turn * Math.PI * 2
    }

    resize() {
        super.resize()
        this.#fit()
    }

    destroy() {
        super.destroy()
        gsap.killTweensOf(this)
    }
}
