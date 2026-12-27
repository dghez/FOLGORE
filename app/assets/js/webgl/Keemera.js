import events, { EVENTS } from '@js/events'

// Loaded with Keemera on every page: only small files, or the ones used all over the site
const PRELOAD = [
    { key: 'logo', type: 'gltf', path: '/webgl/logo.glb' },
    { key: 'matcap-gold', type: 'texture', path: '/webgl/matcap-gold.jpg', colorSpace: 'SRGBColorSpace' },
]

const EMPTY_PAGE_WARNING = 3000

// touch only: canvas above and below the screen, in screens, so a fast scroll doesn't show its edges.
// Raise it only if they show on a real phone: every bit is more pixels to draw
const TOUCH_PADDING = 0.1

// an error thrown here would leave the page transition halfway, and the navigation locked
const safely = (callback) => {
    try {
        callback()
    } catch (error) {
        console.error(error)
    }
}

/**
 * The site's WebGL: one Keemera instance, shared by every page.
 *
 * <Webgl /> mounts it, components add their objects with addToPage(route.path, ...objects),
 * page-transition.global.js and <LibraryIntro /> make the pages enter and leave.
 * three.js loads in mount(), so importing this file costs nothing.
 */
class Keemera {
    app = null // the instance of the library
    pages = new Map() // route.path → Page

    #Page = null
    #state = null
    #scroll = 0
    #shown = [] // the pages in the scene: two during a transition
    #current = {} // { path, el, tl } of the last page that entered
    #opacity = 1
    #isRunning = false
    #wrapper = null
    #isTouch = false
    #padding = 0
    #mountId = 0
    #waiting = new Map() // route.path → called when the page gets its objects
    #unsubscribers = []

    #started = null // resolves with true, or with false if Keemera can't start
    #resolveStarted = null

    constructor() {
        this.#reset()
    }

    get store() {
        return this.app?.store
    }

    #reset() {
        this.#started = new Promise((resolve) => { this.#resolveStarted = resolve })

        // if Keemera can't start this stays pending: the components never create their objects
        this.ready = new Promise((resolve) => {
            this.#started.then((isStarted) => { if (isStarted) resolve() })
        })
    }

    async mount({ wrapper, canvas }) {
        const id = ++this.#mountId
        let app = null

        try {
            const [library, { default: Page }] = await Promise.all([import('@dghez/keemera'), import('./Page')])
            if (id !== this.#mountId) return

            app = new library.Keemera({
                wrapper,
                canvas,
                autoRun: false, // FOLGORE drives the tick and the resize
                autoResize: false,
                gestures: false, // on touch they swallow the clicks on the page
                clearAlpha: 0,
                camera: { useDomSize: true, fov: 30 }, // 1 unit = 1 css pixel
                renderer: { antialias: window.devicePixelRatio <= 1 },
                preload: PRELOAD,
            })

            this.#Page = Page
            this.#wrapper = wrapper
            this.#listen(app, library)

            await app.ready
            if (id !== this.#mountId) return
        } catch (error) {
            if (id !== this.#mountId) return

            console.error('[Keemera] can\'t start, the site goes on without 3D:', error)
            this.#stopListening()
            app?.destroy()
            this.#resolveStarted(false)
            return
        }

        this.app = app
        if (import.meta.dev) window.keemera = this

        this.#resolveStarted(true)
    }

    unmount() {
        this.#mountId++
        this.#stopListening()

        this.pages.forEach(page => safely(() => page.destroy()))
        this.pages.clear()
        this.#shown = []
        this.#isRunning = false

        this.app?.destroy()
        this.app = null
        this.#reset()
    }

    /** PAGES */

    // only records which page the objects belong to
    addToPage(path, ...objects) {
        if (!this.pages.has(path)) this.pages.set(path, new this.#Page())

        const page = this.pages.get(path)
        page.add(...objects)

        objects.forEach(object => object.ready?.catch?.(error => console.error(error)))

        // the page has already entered: it wasn't waiting for these objects
        if (path === this.#current.path) {
            this.#show(page)
            objects.forEach(object => safely(() => object.enter?.({ tl: this.#current.tl })))
        }

        this.#waiting.get(path)?.()

        return page
    }

    getPage(path) {
        return this.pages.get(path)
    }

    // ends when the page has its objects and their files, or when a file fails
    async waitForPage(path) {
        if (!await this.#started) return

        if (!this.pages.has(path)) await this.#waitForObjects(path)

        await Promise.allSettled(this.pages.get(path)?.objects.map(object => object.ready) ?? [])
    }

    #waitForObjects(path) {
        const warning = import.meta.dev && setTimeout(() => {
            console.warn(`[Keemera] ${path} has webgl: true but never calls addToPage(), so it stays hidden`)
        }, EMPTY_PAGE_WARNING)

        return new Promise((resolve) => {
            this.#waiting.set(path, () => {
                clearTimeout(warning)
                this.#waiting.delete(path)
                resolve()
            })
        })
    }

    // on a cold load there is no el and no tl
    enterPage(path, { el, tl } = {}) {
        if (path === this.#current.path) return
        this.#current = { path, el, tl }

        const page = this.pages.get(path)
        if (!page) return

        this.#show(page)
        safely(() => page.enter({ tl }))
    }

    leavePage(path, { el, tl } = {}) {
        this.#waiting.get(path)?.()

        const page = this.pages.get(path)
        if (!page) return

        // the middleware has just reset the scroll and moved the page: the canvas goes with them, and measure again, once
        this.app.setScroll(this.#scroll)
        this.#moveCanvas()
        page.follow(el)
        safely(() => page.resize(this.#state))
        safely(() => page.leave({ tl }))
    }

    // keep: out of the scene but not destroyed, getPage() finds it as it was
    removePage(path, { keep = false } = {}) {
        // the transition is over. APP_RESIZE comes right after, and everything measures its final position
        this.#shown.forEach(page => page.follow(null))
        this.#current.el = this.#current.tl = undefined

        const page = this.pages.get(path)
        if (!page) return

        page.removeFromParent()
        this.#shown = this.#shown.filter(shown => shown !== page)
        if (keep) return

        this.pages.delete(path)
        safely(() => page.destroy())
    }

    #show(page) {
        if (!this.#shown.includes(page)) {
            this.#shown.push(page)
            this.app.scene.add(page)
        }

        page.follow(this.#current.el)
        safely(() => page.resize(this.#state))
    }

    /** LOOP */

    #listen(app, { EVENTS: KEEMERA_EVENTS, PRIORITY: KEEMERA_PRIORITY }) {
        const onTick = ({ y }) => {
            this.#scroll = y
            if (this.app) this.#tick()
        }

        // not only on tick: a page that leaves resets the scroll between two frames
        const onScroll = ({ y }) => { this.#scroll = y }
        const onResize = () => safely(() => app.resize())
        const onPointerMove = ({ clientX, clientY }) => {
            app.events.emit(KEEMERA_EVENTS.APP_MOUSE_MOVE, { xy: [clientX, clientY] })
        }

        window.addEventListener('pointermove', onPointerMove, { passive: true })

        this.#unsubscribers = [
            events.on(EVENTS.APP_TICK, onTick),
            events.on(EVENTS.APP_SCROLL, onScroll),
            events.on(EVENTS.APP_RESIZE, onResize),
            () => window.removeEventListener('pointermove', onPointerMove),
        ]

        // removed by app.destroy()
        app.events.on(KEEMERA_EVENTS.APP_RESIZE, () => this.#fitCanvas(app.store), KEEMERA_PRIORITY.first)
        app.events.on(KEEMERA_EVENTS.APP_TICK, this.#updatePages)
        app.events.on(KEEMERA_EVENTS.APP_RESIZE, this.#resizePages)
    }

    #stopListening() {
        this.#unsubscribers.forEach(unsubscribe => unsubscribe())
        this.#unsubscribers = []
    }

    #tick() {
        const hasPages = this.#shown.length > 0

        // nothing to draw: one last frame clears the canvas, then it stops
        if (!hasPages && !this.#isRunning) return
        if (!this.#isRunning) this.app.time.resume()
        this.#isRunning = hasPages

        // the same scroll moves the canvas and places the objects: that's what keeps them on their boxes
        this.app.setScroll(this.#scroll)
        this.#moveCanvas()
        this.app.tick()
    }

    /** CANVAS */

    // Keemera has just made the canvas as big as the screen. On touch it also gets the padding, and the camera
    // keeps its frame: 0,0 is still the middle of the screen, and state.height the height of the screen
    #fitCanvas({ gl, camera, viewport, uniforms }) {
        const { width, height, isTouch } = viewport
        this.#isTouch = isTouch

        if (!isTouch) {
            camera.clearViewOffset()
            this.#wrapper.style.transform = ''
            return
        }

        this.#padding = Math.round(height * TOUCH_PADDING)
        const canvasHeight = height + this.#padding * 2

        gl.setSize(width, canvasHeight)
        camera.setViewOffset(width, height, 0, -this.#padding, width, canvasHeight)
        uniforms.resolution.value.y = canvasHeight // shaders divide gl_FragCoord by it
    }

    // on touch the canvas scrolls with the page: this brings it back over the screen
    #moveCanvas() {
        if (!this.#isTouch) return

        this.#wrapper.style.transform = `translate3d(0, ${this.#scroll - this.#padding}px, 0)`
    }

    #updatePages = (state) => {
        let opacity = 0

        for (let i = 0; i < this.#shown.length; i++) {
            const page = this.#shown[i]
            const pageOpacity = page.opacity

            page.visible = pageOpacity > 0.01 // where the enter starts
            if (page.visible) opacity = Math.max(opacity, pageOpacity)

            page.update(state)
        }

        this.#setOpacity(opacity)
    }

    #resizePages = (state) => {
        this.#state = state
        this.#shown.forEach(page => page.resize(state))
    }

    // the canvas fades with the HTML page
    #setOpacity(opacity) {
        if (opacity === this.#opacity) return

        this.#opacity = opacity
        this.#wrapper.style.opacity = opacity
    }
}

export default new Keemera()
