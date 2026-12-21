/**
 * Conversation ID Generator
 * 
 * Generates unique conversation IDs for tracking chat sessions.
 * Uses a combination of timestamp and random string for uniqueness.
 */

/**
 * Generate a unique conversation ID
 * @returns {string} - Format: chat-{timestamp}-{random}
 */
export function generateConversationId() {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 9)
    return `chat-${timestamp}-${random}`
}

/**
 * Extract IP-based identifier (for rate limiting context, not for logging)
 * @param {string} ip
 * @returns {string}
 */
export function sanitizeIpForId(ip) {
    // Hash or truncate IP to avoid exposing full IP in logs
    return ip.substring(0, 8).replace(/[.:]/g, "x")
}
