/**
 * Conversation ID Generator
 *
 * Generates unique conversation IDs for tracking chat sessions.
 */

/**
 * Generate a unique conversation ID.
 * @returns {string} - Format: chat-{uuid} or chat-{timestamp}-{random}
 */
export function generateConversationId() {
    if (typeof globalThis.crypto?.randomUUID === "function") {
        return `chat-${globalThis.crypto.randomUUID()}`
    }
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 9)
    return `chat-${timestamp}-${random}`
}
