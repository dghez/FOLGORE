import { defineStore } from "pinia"

export const useMainStore = defineStore("main", () => {
    const isDebug = ref(false)
    const setIsDebug = (v) => (isDebug.value = v)

    const isMenuOpened = ref(false)
    const setIsMenuOpened = (v) => (isMenuOpened.value = v)

    // true until the first navigation (set false by the page-transition middleware, never back):
    // read it once in a page (setup / onMounted) to know if it was opened by a cold load or a navigation
    const isFirstLoad = ref(true)
    const setIsFirstLoad = (v) => (isFirstLoad.value = v)

    return {
        isDebug, setIsDebug,
        isFirstLoad, setIsFirstLoad,
        isMenuOpened, setIsMenuOpened,
    }
})
