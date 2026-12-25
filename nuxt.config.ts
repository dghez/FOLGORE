import tailwindcss from "@tailwindcss/vite"
import ViteYaml from '@modyfi/vite-plugin-yaml'

import { BASE_URL, DESCRIPTION, SHARE_IMAGE, SHARE_IMAGE_WIDTH, SHARE_IMAGE_HEIGHT, BASE_TITLE_TEMPLATE, MAIN_COLOR } from './app/composables/useSeo'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: { enabled: process.env.NODE_ENV !== 'production' },

    modules: [
        '@nuxtjs/sitemap',
        '@nuxt/eslint',
        "@pinia/nuxt",
        '@vueuse/nuxt',
    ],

    // TAILWIND
    css: ['@/assets/css/main.css'],
    vite: {
        resolve:{
            alias:{ // add those in tsconfig.json too, be smart
                '@js': '@/assets/js',
            }
        },
        plugins: [
            tailwindcss(),
            ViteYaml(),
        ],
        // three.js loads after the first paint: found that late, Vite would reload the page in dev
        optimizeDeps: {
            include: ['@dghez/keemera', '@dghez/keemera/shards', '@dghez/keemera/helpers', 'three', 'postprocessing'],
        },
    },

    nitro: {
        prerender: {
            crawlLinks: true,
        }
    },

    // SEO + use in pair with useSeo
    site: {
        url: BASE_URL,
        name: BASE_TITLE_TEMPLATE,
    },

    app: {
        head: {
            charset: 'utf-8',
            viewport: 'width=device-width, initial-scale=1',
            title: BASE_TITLE_TEMPLATE,
            meta: [
                { name: 'format-detection', content: 'telephone=no' },
                { name: 'robots', content: 'index, follow' },
                { name: 'description', content: DESCRIPTION },

                { property: 'og:title', content: BASE_TITLE_TEMPLATE },
                { property: 'og:site_name', content: BASE_TITLE_TEMPLATE },
                { property: 'og:description', content: DESCRIPTION },
                { property: 'og:locale', content: 'en_gb' },
                { property: 'og:type', content: 'website' },

                { property: 'og:image', content: SHARE_IMAGE },
                { property: 'og:image:secure_url', content: SHARE_IMAGE },
                { property: 'og:image:type', content: 'image/jpeg' },
                { property: 'og:image:width', content: String(SHARE_IMAGE_WIDTH) },
                { property: 'og:image:height', content: String(SHARE_IMAGE_HEIGHT) },

                { name: 'twitter:image', content: SHARE_IMAGE },
                { name: 'twitter:card', content: 'summary_large_image' },

                { name: 'theme-color', content: MAIN_COLOR },
                { name: 'msapplication-TileColor', content: MAIN_COLOR },
            ],
            htmlAttrs: {
                lang: 'en'
            },
            link: [
                // GENERATED USING https://realfavicongenerator.net/
                { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png' },
                { rel: 'icon', type: 'image/svg+xml', sizes: '16x16', href: '/favicon.svg' },
                { rel: 'shortcut icon', href: '/favicon.ico' },
                { rel: 'manifest', href: '/site.webmanifest' },
                // { rel: 'mask-icon', href: '/safari-pinned-tab.svg', color: MAIN_COLOR },
            ],
        },
    },

    eslint: {
        config: {
            stylistic: false // <---
        }
    },
    plugins: [
        { src: "~/plugins/disableScrollRestoration.js", mode: 'client' },
        { src: '~/plugins/debug.js', mode: 'client' },
        { src: '~/plugins/gsap.js', mode: 'client' },
        { src: '~/plugins/resize.js', mode: 'client' },
        { src: '~/plugins/scroll.js', mode: 'client' },
        { src: '~/plugins/ticker.js', mode: 'client' },
        { src: '~/plugins/device.js', mode: 'client' },
    ]
})
