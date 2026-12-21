const endpoint = import.meta.env.VITE_AI_CHAT_ENDPOINT || "/api/ai/chat"

export const sendChatMessages = async (messages) => {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({messages})
    })

    const payload = await response.json().catch(() => null)
    if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || "The AI assistant is temporarily unavailable.")
    }
    return payload.data
}
