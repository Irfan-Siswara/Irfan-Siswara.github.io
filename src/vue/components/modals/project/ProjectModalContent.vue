<template>
    <div class="project-modal-content">
        <!-- Title -->
        <h1 class="mb-2 fw-bold"
            v-html="localize(item.locales, 'title')"/>

        <!-- Tags -->
        <div v-if="parsedTags && parsedTags.length"
             class="tags-wrapper text-3 mt-2 mt-lg-3">
            <span class="d-none d-lg-inline">
                <i class="fa-solid fa-tag opacity-75"/>
                {{localizeFromStrings("tags")}}:
            </span>

            <Tags class="mt-1 mt-lg-0" :tags="parsedTags"/>
        </div>

        <!-- Blocks -->
        <template v-for="block in blocks">
            <div v-if="block.visibility" class="project-modal-content-block">
                <h5 :class="block.titleClass">
                    <i :class="`${block.titleFaIcon}`"/>
                    <span v-html="block.title"/>
                </h5>

                <p class="text-3 mb-0" v-html="block.description"/>

                <SocialLinks v-if="block.links"
                             :items="block.links"
                             class="social-links"
                             size="2"
                             variant="dark"/>
            </div>
        </template>

        <!-- Interface Previews -->
        <div v-if="screenshots.length" class="project-modal-content-block">
            <h5>
                <i class="fa-solid fa-images"/>
                <span>{{ localizeFromStrings("project_previews") }}</span>
            </h5>

            <div class="project-screenshots-grid">
                <button v-for="(shot, idx) in screenshots"
                        :key="shot.img"
                        type="button"
                        class="project-screenshot-card"
                        @click="activeIndex = idx">
                    <ImageView :src="shot.img"
                               :alt="getShotLabel(shot, idx)"
                               :resolve-path="true"
                               :spinner-enabled="true"
                               class="project-screenshot-image"/>
                    <span class="project-screenshot-caption">
                        <span>{{ getShotLabel(shot, idx) }}</span>
                        <i class="fa-solid fa-expand"/>
                    </span>
                </button>
            </div>
        </div>

        <!-- Inline Lightbox -->
        <div v-if="activeShot"
             class="project-lightbox"
             role="dialog"
             aria-modal="true"
             :aria-label="getShotLabel(activeShot, activeIndex)"
             @click.self="activeIndex = -1">
            <div class="project-lightbox-panel">
                <div class="project-lightbox-header">
                    <span class="project-lightbox-title">{{ getShotLabel(activeShot, activeIndex) }}</span>
                    <button type="button"
                            class="project-lightbox-close"
                            aria-label="Close preview"
                            @click="activeIndex = -1">
                        <i class="fa-solid fa-xmark"/>
                    </button>
                </div>

                <div class="project-lightbox-stage">
                    <ImageView :src="activeShot.img"
                               :alt="getShotLabel(activeShot, activeIndex)"
                               :resolve-path="true"
                               :spinner-enabled="true"
                               class="project-lightbox-image"/>
                </div>

                <div v-if="screenshots.length > 1" class="project-lightbox-nav">
                    <button type="button" @click="stepShot(-1)">
                        <i class="fa-solid fa-chevron-left"/> Prev
                    </button>
                    <span>{{ activeIndex + 1 }} / {{ screenshots.length }}</span>
                    <button type="button" @click="stepShot(1)">
                        Next <i class="fa-solid fa-chevron-right"/>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import {computed, inject, ref, watch} from "vue"
import Tags from "/src/vue/components/widgets/Tags.vue"
import SocialLinks from "/src/vue/components/widgets/SocialLinks.vue"
import ImageView from "/src/vue/components/widgets/ImageView.vue"

const props = defineProps({
    /** @type {ArticleItem} **/
    item: {
        type: Object,
        required: false
    },
})

/** @type {Function} */
const localize = inject("localize")

/** @type {Function} */
const localizeFromStrings = inject("localizeFromStrings")

const activeIndex = ref(-1)

watch(() => props.item, () => {
    activeIndex.value = -1
})

const parsedTags = computed(() => {
    const tags = localize(props.item.locales, "tags")
    if(Array.isArray(tags))
        return tags
    return []
})

const screenshots = computed(() => {
    return Array.isArray(props.item?.screenshots) ? props.item.screenshots : []
})

const activeShot = computed(() => {
    if (activeIndex.value < 0 || activeIndex.value >= screenshots.value.length)
        return null
    return screenshots.value[activeIndex.value]
})

const getShotLabel = (shot, idx) => {
    if (shot?.locales && typeof shot.locales.getTranslation === "function") {
        const localized = localize(shot.locales, "label", true)
        if (localized) return localized
    }
    return shot?.label || `Preview ${idx + 1}`
}

const stepShot = (delta) => {
    const total = screenshots.value.length
    if (!total) return
    activeIndex.value = (activeIndex.value + delta + total) % total
}

const blocks = computed(() => {
    const description = localize(props.item.locales, "description")
    const links = props.item.links

    return [
        {
            visibility: description,
            titleClass: "d-none d-lg-inline-block",
            title: localizeFromStrings("about"),
            titleFaIcon: "fa-solid fa-file",
            description: description,
            links: null
        },

        {
            visibility: links?.length,
            titleClass: "",
            title: localizeFromStrings("where_to_find"),
            titleFaIcon: "fa-solid fa-globe",
            description: localizeFromStrings("where_to_find_description")
                .replace("{project}", `<b>${localize(props.item.locales, "title")}</b>`),
            links: links.map((link) => {return {
                href: link.href,
                faIcon: link.faIcon,
                id: link.stringKey
            }})
        }
    ]
})
</script>

<style lang="scss" scoped>
@import "/src/scss/_theming.scss";

div.project-modal-content {
    width: 100%;
    @include media-breakpoint-down($navigation-sidebar-breakpoint) {
        text-align: center;
    }
}

div.tags-wrapper {
    display: flex;

    span {
        display: flex;
        align-items: center;
        justify-content: center;

        white-space: nowrap;
        margin-right: 10px;
        margin-bottom: 3px;

        i {
            margin-right: 4px;
        }
    }

    @include media-breakpoint-down($navigation-sidebar-breakpoint) {
        flex-direction: column;
        span {
            margin-bottom: 8px;
        }
    }
}

div.project-modal-content-block {
    margin-top: 30px;

    h5 {
        font-weight: bold;
    }

    i {
        min-width: 25px;
        margin-right: 5px;
        text-align: center;
        @include media-breakpoint-down(md) {
            min-width: 0;
        }
    }

    div.social-links {
        margin-top: 12px;
    }

    @include media-breakpoint-down($navigation-sidebar-breakpoint) {
        margin-top: 25px;
    }
}

.project-screenshots-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 12px;

    @include media-breakpoint-down(sm) {
        grid-template-columns: 1fr;
    }
}

.project-screenshot-card {
    padding: 0;
    border: 1px solid $light-3;
    border-radius: 10px;
    background: $light;
    overflow: hidden;
    text-align: left;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;

    &:hover {
        transform: translateY(-2px);
        border-color: $primary;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
    }
}

.project-screenshot-image {
    width: 100%;
    aspect-ratio: 16 / 9;
    background: $dark;

    :deep(img.image) {
        object-fit: cover;
    }
}

.project-screenshot-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    font-size: 0.78rem;
    font-weight: 600;
    color: $text-default-color;

    i {
        min-width: auto;
        margin-right: 0;
        color: $light-7;
        font-size: 0.75rem;
    }
}

.project-lightbox {
    position: fixed;
    inset: 0;
    z-index: 1080;
    padding: 20px;
    background: rgba(15, 23, 42, 0.86);
    display: flex;
    align-items: center;
    justify-content: center;
}

.project-lightbox-panel {
    width: min(1040px, 100%);
    max-height: 92vh;
    border-radius: 12px;
    background: $light;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
}

.project-lightbox-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid $light-3;
}

.project-lightbox-title {
    font-weight: 600;
    font-size: 0.92rem;
    color: $text-default-color;
}

.project-lightbox-close {
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 50%;
    background: $light-2;
    color: $text-default-color;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.project-lightbox-stage {
    background: #0f172a;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: auto;
}

.project-lightbox-image {
    width: 100%;
    max-height: 75vh;

    :deep(img.image) {
        object-fit: contain;
        max-height: 75vh;
    }
}

.project-lightbox-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-top: 1px solid $light-3;
    font-size: 0.84rem;

    button {
        border: 1px solid $light-4;
        border-radius: 8px;
        padding: 5px 12px;
        background: $light;
        color: $text-default-color;
        font-weight: 500;
    }
}
</style>
