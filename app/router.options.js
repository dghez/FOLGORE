import { START_LOCATION } from 'vue-router'

// Every page opens at the top, back / forward and reload included: overrides Nuxt's default, which goes back to the
// saved position. On navigation the page transition already puts the scroll at 0 (middleware/page-transition.global.js),
// so the router leaves it alone
export default {
    scrollBehavior: (to, from) => {
        const isColdLoad = from === START_LOCATION

        // #anchor in the page, or in the address on a cold load
        if (to.hash && (isColdLoad || to.path === from.path)) return { el: to.hash }

        return isColdLoad ? { left: 0, top: 0 } : false
    },
}
