<template>
    <figure>
        <slot/>
        <img
            ref="imageRef"
            :src="src"
            :alt="alt"
            :class="isLoaded ? 'transition-opacity duration-500 ease-out opacity-100' : 'opacity-0'"
            :loading="eager ? 'eager' : 'lazy'"
            draggable="false"
            decoding="async"
        >
    </figure>
</template>

<script setup>
const props = defineProps({
    src: {
        type: String,
        required: true
    },
    alt: {
        type: String,
        default: ''
    },
    eager: {
        type: Boolean,
        default: false
    }
})

const imageRef = ref(null)
const isLoaded = ref(false)

onMounted(async() => {
    await nextTick()

    if (imageRef.value) {
        if (imageRef.value.complete) {
            isLoaded.value = true
        } else {
            imageRef.value.onload = () => isLoaded.value = true
        }
    }
})
</script>
