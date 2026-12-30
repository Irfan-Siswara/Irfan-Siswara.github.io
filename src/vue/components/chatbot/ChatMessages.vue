<template>
    <div ref="container" class="chat-messages" role="log" aria-live="polite">
        <div v-if="messages.length === 0" class="chat-empty">
            <i class="fa-solid fa-comments"/>
            <p>{{ emptyText }}</p>
        </div>

        <div v-for="(message, index) in messages" :key="index"
             class="chat-message-row"
             :class="`chat-message-${message.role}`">
            <div class="chat-message-bubble">
                <div v-if="message.role === 'assistant'" class="chat-message-content" v-html="renderMarkdown(message.content)"/>
                <div v-else class="chat-message-content">{{ message.content }}</div>
                <button v-if="message.role === 'assistant'"
                        class="copy-response"
                        type="button"
                        :aria-label="copyLabel"
                        @click="emit('copy', message.content)">
                    <i :class="copiedContent === message.content ? 'pi pi-check' : 'pi pi-copy'"/>
                </button>
            </div>
        </div>

        <div v-if="loading" class="chat-message-row chat-message-assistant">
            <div class="chat-loading" aria-label="Assistant is typing">
                <span/><span/><span/>
            </div>
        </div>
    </div>
</template>

<script setup>
import {nextTick, ref, watch} from "vue"
import DOMPurify from "dompurify"
import {marked} from "marked"

const props = defineProps({
    messages: {type: Array, default: () => []},
    loading: Boolean,
    emptyText: {type: String, default: "Ask me anything about this portfolio."},
    copyLabel: {type: String, default: "Copy response"},
    copiedContent: {type: String, default: ""}
})

const emit = defineEmits(["copy"])
const container = ref(null)

marked.setOptions({gfm: true, breaks: true})

const renderMarkdown = (content) => DOMPurify.sanitize(marked.parse(content))

watch(() => [props.messages.length, props.loading], async () => {
    await nextTick()
    if (container.value) container.value.scrollTop = container.value.scrollHeight
})
</script>

<style lang="scss" scoped>
@import "/src/scss/_theming.scss";

.chat-messages {
    min-height: 0;
    overflow-y: auto;
    padding: 14px 12px;
    background: $light-1;
}

.chat-empty {
    height: 100%;
    min-height: 180px;
    color: $light-6;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
}

.chat-empty i {
    color: $primary;
    font-size: 2rem;
    margin-bottom: 8px;
}

.chat-empty p {
    max-width: 280px;
}

.chat-message-row {
    display: flex;
    margin-bottom: 10px;
}

.chat-message-user {
    justify-content: flex-end;
}

.chat-message-assistant {
    justify-content: flex-start;
}

.chat-message-bubble {
    max-width: 82%;
    position: relative;
    border-radius: 12px;
    padding: 9px 10px;
    color: $text-default-color;
    background: $light;
    border: 1px solid $light-3;
}

.chat-message-user .chat-message-bubble {
    color: $light;
    background: $primary;
    border-color: $primary;
}

.chat-message-content {
    font-size: 0.84rem;
    line-height: 1.45;
    overflow-wrap: anywhere;
}

.chat-message-content :deep(p) {
    margin-bottom: 0.5rem;
}

.chat-message-content :deep(p:last-child) {
    margin-bottom: 0;
}

.chat-message-content :deep(pre),
.chat-message-content :deep(code) {
    font-family: Consolas, monospace;
}

.chat-message-content :deep(pre) {
    max-width: 100%;
    overflow-x: auto;
    padding: 8px;
    border-radius: 6px;
    background: $dark;
    color: $light;
}

.chat-message-content :deep(table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
}

.chat-message-content :deep(th),
.chat-message-content :deep(td) {
    border: 1px solid $light-4;
    padding: 4px 6px;
}

.copy-response {
    position: absolute;
    right: 4px;
    bottom: -24px;
    width: 26px;
    height: 24px;
    border: 0;
    color: $light-6;
    background: transparent;
}

.chat-loading {
    display: flex;
    gap: 4px;
    padding: 12px 14px;
    border-radius: 12px;
    background: $light;
    border: 1px solid $light-3;
}

.chat-loading span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $light-6;
    animation: chat-bounce 1s infinite ease-in-out;
}

.chat-loading span:nth-child(2) {
    animation-delay: 120ms;
}

.chat-loading span:nth-child(3) {
    animation-delay: 240ms;
}

@keyframes chat-bounce {
    0%, 60%, 100% { transform: translateY(0); }
    30% { transform: translateY(-5px); }
}
</style>
