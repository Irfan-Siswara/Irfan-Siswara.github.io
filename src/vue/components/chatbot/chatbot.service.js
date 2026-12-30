const endpoint = (import.meta.env.VITE_AI_CHAT_ENDPOINT || "/api/chat").trim()
const REQUEST_TIMEOUT_MS = 35000

export const sendChatMessages = async (messages) => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages }),
            signal: controller.signal
        })

        const payload = await response.json().catch(() => null)
        if (!response.ok || !payload?.success) {
            throw new Error(payload?.error || "The AI assistant is temporarily unavailable.")
        }
        return payload.data
    } catch (error) {
        if (error?.name === "AbortError") {
            throw new Error("The AI assistant took too long to respond.")
        }
        throw error
    } finally {
        clearTimeout(timeout)
    }
}
