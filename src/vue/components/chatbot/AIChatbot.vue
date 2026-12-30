<template>
    <div class="ai-chatbot">
        <section v-if="isOpen" class="chat-window" aria-label="Asisten AI">
            <header class="chat-header">
                <div class="chat-title">
                    <span class="chat-avatar">
                        <img :src="avatarUrl" alt="AI Assistant Avatar" />
                    </span>
                    <div>
                        <strong>{{ title }}</strong>
                        <span :class="{offline: hasError}">
                            <i class="status-dot"/> {{ statusText }}
                        </span>
                    </div>
                </div>
                <div class="chat-actions">
                    <button type="button" :aria-label="newChatLabel" :title="newChatLabel" @click="newChat">
                        <i class="pi pi-plus"/>
                    </button>
                    <button type="button" :aria-label="closeLabel" :title="closeLabel" @click="isOpen = false">
                        <i class="pi pi-minus"/>
                    </button>
                </div>
            </header>

            <ChatMessages
                :messages="messages"
                :loading="loading"
                :empty-text="emptyText"
                :copy-label="copyLabel"
                :copied-content="copiedContent"
                @copy="copyResponse"
            />

            <div v-if="errorMessage" class="chat-error" role="alert">
                {{ errorMessage }}
            </div>

            <div v-if="lastUserMessage" class="chat-regenerate">
                <button type="button" :disabled="loading" @click="regenerate">
                    <i class="pi pi-refresh"/> {{ regenerateLabel }}
                </button>
                <button type="button" :disabled="loading" @click="clearChat">
                    {{ clearLabel }}
                </button>
            </div>

            <ChatInput
                :loading="loading"
                :placeholder="inputPlaceholder"
                :send-label="sendLabel"
                @send="sendMessage"
            />
        </section>

        <button class="chat-fab"
                type="button"
                :aria-label="openLabel"
                :aria-expanded="isOpen"
                :title="openLabel"
                @click="isOpen = !isOpen">
            <i :class="isOpen ? 'pi pi-times' : 'fa-solid fa-comment-dots'"/>
        </button>
    </div>
</template>

<script setup>
import {computed, inject, ref} from "vue"
import ChatMessages from "./ChatMessages.vue"
import ChatInput from "./ChatInput.vue"
import {sendChatMessages} from "./chatbot.service.js"

const selectedLanguage = inject("selectedLanguage")
const avatarUrl = `${import.meta.env.BASE_URL}images/pictures/chatbot.jpeg`
const isIndonesian = computed(() => selectedLanguage?.value?.id === "id")
const isOpen = ref(false)
const loading = ref(false)
const hasError = ref(false)
const errorMessage = ref("")
const messages = ref([])
const lastUserMessage = ref("")
const copiedContent = ref("")

const title = computed(() => isIndonesian.value ? "Asisten AI" : "AI Assistant")
const statusText = computed(() => {
    if (loading.value) return isIndonesian.value ? "Menulis..." : "Thinking..."
    if (hasError.value) return isIndonesian.value ? "Tidak tersedia" : "Unavailable"
    return isIndonesian.value ? "Online" : "Online"
})
const openLabel = computed(() => isIndonesian.value ? "Buka Asisten AI" : "Open AI Assistant")
const closeLabel = computed(() => isIndonesian.value ? "Minimalkan" : "Minimize")
const newChatLabel = computed(() => isIndonesian.value ? "Percakapan baru" : "New conversation")
const clearLabel = computed(() => isIndonesian.value ? "Hapus percakapan" : "Clear conversation")
const regenerateLabel = computed(() => isIndonesian.value ? "Buat ulang" : "Regenerate")
const copyLabel = computed(() => isIndonesian.value ? "Salin jawaban" : "Copy response")
const sendLabel = computed(() => isIndonesian.value ? "Kirim pesan" : "Send message")
const emptyText = computed(() => isIndonesian.value
    ? "Tanyakan apa saja tentang portofolio atau penggunaan aplikasi ini."
    : "Ask me anything about this portfolio or how to use this application.")
const inputPlaceholder = computed(() => isIndonesian.value ? "Tulis pesan..." : "Type a message...")

const requestResponse = async (history) => {
    loading.value = true
    hasError.value = false
    errorMessage.value = ""
    try {
        const data = await sendChatMessages(history)
        messages.value.push({role: data.role || "assistant", content: data.content})
    } catch (error) {
        hasError.value = true
        errorMessage.value = error.message || (isIndonesian.value
                    ? "Maaf, layanan obrolan sedang tidak tersedia."
                    : "Sorry, the chat service is unavailable.")
    } finally {
        loading.value = false
    }
}

const sendMessage = async (content) => {
    messages.value.push({role: "user", content})
    lastUserMessage.value = content
    await requestResponse(messages.value.map(({role, content}) => ({role, content})))
}

const regenerate = async () => {
    if (!lastUserMessage.value) return
    if (messages.value.at(-1)?.role === "assistant") messages.value.pop()
    await requestResponse(messages.value.map(({role, content}) => ({role, content})))
}

const newChat = () => {
    messages.value = []
    lastUserMessage.value = ""
    errorMessage.value = ""
    hasError.value = false
}

const clearChat = newChat

const copyResponse = async (content) => {
    try {
        await navigator.clipboard.writeText(content)
        copiedContent.value = content
        setTimeout(() => copiedContent.value = "", 1500)
    } catch {
        copiedContent.value = ""
    }
}
</script>

<style lang="scss" scoped>
@import "/src/scss/_theming.scss";

.ai-chatbot {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 1000;
}

.chat-fab {
    width: 58px;
    height: 58px;
    border: 0;
    border-radius: 50%;
    color: $light;
    background: $primary;
    box-shadow: 0 10px 28px rgba(33, 37, 41, 0.28);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;
    font-size: 1.25rem;
    transition: transform 180ms ease, box-shadow 180ms ease;
}

.chat-fab:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 32px rgba(33, 37, 41, 0.34);
}

.chat-fab:focus-visible,
.chat-header button:focus-visible,
.chat-regenerate button:focus-visible {
    outline: 3px solid $nav-highlight;
    outline-offset: 2px;
}

.chat-window {
    width: 400px;
    height: min(620px, calc(100vh - 110px));
    margin: 0 0 12px auto;
    border: 1px solid $light-3;
    border-radius: 16px;
    background: $light;
    box-shadow: 0 18px 48px rgba(33, 37, 41, 0.28);
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto auto auto;
    overflow: hidden;
}

.chat-header {
    min-height: 68px;
    padding: 12px 14px;
    color: $light;
    background: $nav-background;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.chat-title {
    display: flex;
    align-items: center;
    gap: 10px;
}

.chat-title strong,
.chat-title span {
    display: block;
}

.chat-title strong {
    font-size: 0.98rem;
}

.chat-title > div > span {
    margin-top: 2px;
    color: $nav-contrast-80;
    font-size: 0.72rem;
}

.chat-title > div > span.offline {
    color: #ffd7d7;
}

.chat-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.chat-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #4ee39a;
    display: inline-block;
    margin-right: 4px;
}

.offline .status-dot {
    background: #ff9e9e;
}

.chat-actions {
    display: flex;
    gap: 4px;
}

.chat-actions button {
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 50%;
    color: $light;
    background: transparent;
}

.chat-actions button:hover {
    background: $nav-background-selected;
}

.chat-error {
    padding: 8px 12px;
    color: #842029;
    background: #f8d7da;
    font-size: 0.78rem;
}

.chat-regenerate {
    padding: 5px 10px 0;
    display: flex;
    justify-content: space-between;
}

.chat-regenerate button {
    border: 0;
    background: transparent;
    color: $light-7;
    font-size: 0.75rem;
}

@media (max-width: 575.98px) {
    .ai-chatbot {
        right: 12px;
        bottom: 12px;
    }

    .chat-fab {
        width: 54px;
        height: 54px;
    }

    .chat-window {
        position: fixed;
        left: 8px;
        right: 8px;
        bottom: 74px;
        width: auto;
        height: min(620px, calc(100vh - 82px));
    }
}
</style>
