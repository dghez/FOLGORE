export const BASE_URL = "https://website.com"
export const REPO_URL = "https://github.com/dghez/FOLGORE"
export const DESCRIPTION = 'Description for website'
export const SHARE_IMAGE = BASE_URL + '/share.jpg'
export const SHARE_IMAGE_WIDTH = 1200
export const SHARE_IMAGE_HEIGHT = 630
export const BASE_TITLE_TEMPLATE = 'WEBSITE NAME'
export const MAIN_COLOR = '#1f2bff'
export const TWITTER_HANDLE = '@dghez_'

export const useSeo = (
    { title = undefined, description = undefined, image = SHARE_IMAGE, imageWidth = SHARE_IMAGE_WIDTH, imageHeight = SHARE_IMAGE_HEIGHT } = {}, // ? seo
    pageTitle = '',
    slug = undefined
) => {

    const route = useRoute()
    const finalSlug = slug || route.path // no query params or hash in canonical / og:url
    const finalUrl = `${BASE_URL}${finalSlug}`
    const finalTitle = (title || pageTitle)
        ? `${BASE_TITLE_TEMPLATE} - ${title || pageTitle}`
        : BASE_TITLE_TEMPLATE

    // META
    const descriptions = [
        { name: 'description', key: 'description', content: description || DESCRIPTION },
        { property: 'og:description', key: 'og_description', content: description || DESCRIPTION },
        { property: 'og:image:alt', key: 'og_image_alt', content: description || DESCRIPTION },
        { name: 'twitter:description', key: 'twitter_description', content: description || DESCRIPTION },
        { name: 'twitter:image:alt', key: 'twitter_image_alt', content: description || DESCRIPTION },
    ]

    // IMAGES
    const images = [
        { property: 'og:image', key: 'og_image', content: image || SHARE_IMAGE },
        { property: 'og:image:secure_url', key: 'og_image_secure', content: image || SHARE_IMAGE },
        { property: 'og:image:width', key: 'og_image_width', content: String(imageWidth) },
        { property: 'og:image:height', key: 'og_image_height', content: String(imageHeight) },
        { name: 'twitter:image:src', key: 'twitter_image', content: image || SHARE_IMAGE },
        { name: 'twitter:image', key: 'twitter_image_src', content: image || SHARE_IMAGE },
    ]

    // TITLES
    const titles = [
        { name: 'keywords', key: 'keywords', content: finalTitle },
        { property: 'og:title', key: 'og_title', content: finalTitle },
        { name: 'twitter:title', key: 'twitter_title', content: finalTitle },
    ]

    // URL & SITE ATTRIBUTION (always present, not tied to title/description/image overrides)
    const urlAndSite = [
        { property: 'og:url', key: 'og_url', content: finalUrl },
        { name: 'twitter:site', key: 'twitter_site', content: TWITTER_HANDLE },
    ]

    // HEAD
    useHead({
        title: finalTitle,
        meta: [
            ...urlAndSite,
            ...(title || pageTitle ? titles : []),
            ...(description ? descriptions : []),
            ...(image !== SHARE_IMAGE ? images : []),
        ],
        link: [
            { rel: 'canonical', href: finalUrl },
        ],
    })
}
