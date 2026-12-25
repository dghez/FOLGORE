import { Group } from 'three'
import { gsap } from 'gsap'
import { Shepherd } from '@dghez/keemera'

/**
 * The objects of one page. The group draws them, the shepherd calls their update, resize and destroy.
 * Anything can be added: a class of ours, a Keemera shard, a plain three.js mesh.
 */
export default class Page extends Group {
    #shepherd = new Shepherd()
    #el = null // the HTML page, only while a transition moves it
    #origin = { x: 0, y: 0 }

    add(...objects) {
        objects.forEach((object) => {
            if (object.isObject3D) super.add(object)
            this.#shepherd.add(object)
        })

        return this
    }

    remove(...objects) {
        super.remove(...objects)
        this.#shepherd.remove(...objects)

        return this
    }

    get objects() {
        return this.#shepherd.components
    }

    get opacity() {
        return this.#el ? gsap.getProperty(this.#el, 'opacity') : 1
    }

    // the HTML page moves during a transition and the canvas doesn't: the group takes its x and y
    follow(el) {
        this.#el = el ?? null
    }

    #measureOrigin() {
        this.#origin.x = this.#el ? gsap.getProperty(this.#el, 'x') : 0
        this.#origin.y = this.#el ? gsap.getProperty(this.#el, 'y') : 0
        this.position.set(0, 0, 0)
    }

    enter(params = {}) {
        this.objects.forEach(object => object.enter?.(params))
    }

    leave(params = {}) {
        this.objects.forEach(object => object.leave?.(params))
    }

    update(state) {
        if (this.#el) {
            this.position.x = gsap.getProperty(this.#el, 'x') - this.#origin.x
            this.position.y = this.#origin.y - gsap.getProperty(this.#el, 'y')
        }

        this.#releaseDetached()
        this.#shepherd.update(state)
    }

    // the objects measure their boxes where they are now, so the group starts again from 0
    resize(state) {
        this.#measureOrigin()
        this.#shepherd.resize(state)
    }

    // a box can go while the page stays: a v-if, or a hot reload in dev
    #releaseDetached() {
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const object = this.objects[i]
            if (object.el && !object.el.isConnected) this.release(object)
        }
    }

    // geometries and materials go, textures and models stay in Keemera's cache for the next visit
    release(object) {
        object.destroy?.()

        object.traverse?.((child) => {
            child.geometry?.dispose()
            if (child.material) [child.material].flat().forEach(material => material.dispose())
            if (child.isInstancedMesh) child.dispose()
        })

        this.remove(object)
    }

    destroy() {
        [...this.objects].forEach(object => this.release(object))
        this.#el = null
    }
}
