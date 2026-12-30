<template>
    <form class="chat-input" @submit.prevent="send">
        <textarea
            v-model="draft"
            rows="1"
            :placeholder="placeholder"
            :disabled="loading"
            aria-label="Chat message"
            @keydown="onKeydown"
        />
        <button type="submit" :disabled="loading || !draft.trim()" :aria-label="sendLabel">
            <i class="pi pi-send"/>
        </button>
    </form>
</template>

<script setup>
import {ref} from "vue"

defineProps({
    loading: Boolean,
    placeholder: {type: String, default: "Type a message..."},
    sendLabel: {type: String, default: "Send message"}
})

const emit = defineEmits(["send"])
const draft = ref("")

const send = () => {
    const content = draft.value.trim()
    if (!content) return
    emit("send", content)
    draft.value = ""
}

const onKeydown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault()
        send()
    }
}
</script>

<style lang="scss" scoped>
@import "/src/scss/_theming.scss";

.chat-input {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 38px;
    gap: 8px;
    align-items: end;
    padding: 10px;
    border-top: 1px solid $light-3;
    background: $light;
}

.chat-input textarea {
    min-height: 38px;
    max-height: 100px;
    resize: none;
    border: 1px solid $light-4;
    border-radius: 10px;
    padding: 8px 10px;
    color: $text-default-color;
    background: $light;
    font-family: inherit;
    line-height: 1.35;
}

.chat-input textarea:focus {
    border-color: $primary;
    outline: 2px solid rgba($primary, 0.16);
}

.chat-input button {
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 10px;
    color: $light;
    background: $primary;
}

.chat-input button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}
</style>
