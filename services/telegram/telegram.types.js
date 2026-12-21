/**
 * Telegram logging types and interfaces
 */

export const MessageSender = {
    USER: "USER",
    AI: "AI"
}

export const TelegramConfig = {
    API_BASE_URL: "https://api.telegram.org",
    MAX_MESSAGE_LENGTH: 4096,
    REQUEST_TIMEOUT_MS: 5000,
    MESSAGE_SPLIT_OVERLAP: 50
}

/**
 * @typedef {Object} ConversationMessage
 * @property {string} conversationId - Unique conversation identifier
 * @property {number} messageNumber - Message sequence number
 * @property {string} timestamp - ISO timestamp
 * @property {string} sender - Message sender (USER or AI)
 * @property {string} content - Message content
 * @property {string} [model] - AI model name (for AI responses only)
 */

/**
 * @typedef {Object} TelegramResponse
 * @property {boolean} ok - Success indicator
 * @property {Object} [result] - Response result
 * @property {string} [description] - Error description
 */
