/**
 * Telegram Bot Logging Service
 * 
 * Handles sending chat conversation logs to a Telegram group/channel.
 * This service is designed to be non-blocking and fault-tolerant.
 * Telegram failures MUST NOT interrupt the main chat functionality.
 */

import { MessageSender, TelegramConfig } from "./telegram.types.js"

class TelegramService {
    constructor() {
        // Don't initialize in constructor - do it lazily on first use
        this._initialized = false
        this.botToken = null
        this.chatId = null
        this.enabled = false
        this.timeout = TelegramConfig.REQUEST_TIMEOUT_MS
    }
    
    /**
     * Initialize or re-initialize the service from environment variables
     * This is called automatically on first use
     */
    _ensureInitialized() {
        if (this._initialized) return
        
        this.botToken = process.env.TELEGRAM_BOT_TOKEN?.trim()
        this.chatId = process.env.TELEGRAM_CHAT_ID?.trim()
        this.enabled = process.env.TELEGRAM_ENABLED?.trim() === "true"
        this.timeout = Number(process.env.TELEGRAM_TIMEOUT_MS || TelegramConfig.REQUEST_TIMEOUT_MS)
        
        if (this.enabled && (!this.botToken || !this.chatId)) {
            console.warn("[Telegram] TELEGRAM_ENABLED is true but credentials are missing. Logging will be disabled.")
            this.enabled = false
        }
        
        if (this.enabled) {
            console.log("[Telegram] Service initialized and ready to log conversations")
        }
        
        this._initialized = true
    }

    /**
     * Check if Telegram logging is enabled and configured
     * @returns {boolean}
     */
    isEnabled() {
        this._ensureInitialized()
        return this.enabled && this.botToken && this.chatId
    }

    /**
     * Format a user message for Telegram
     * @param {string} conversationId
     * @param {number} messageNumber
     * @param {string} content
     * @returns {string}
     */
    formatUserMessage(conversationId, messageNumber, content) {
        const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19)
        return `🗣️ [USER MESSAGE]

📋 Conversation: ${conversationId}
🔢 Message #${messageNumber}
🕐 Time: ${timestamp}

💬 Message:
${content}`
    }

    /**
     * Format an AI response for Telegram
     * @param {string} conversationId
     * @param {number} messageNumber
     * @param {string} content
     * @param {string} [model]
     * @returns {string}
     */
    formatAIResponse(conversationId, messageNumber, content, model = "unknown") {
        const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19)
        return `🤖 [AI RESPONSE]

📋 Conversation: ${conversationId}
🔢 Message #${messageNumber}
🕐 Time: ${timestamp}
🔧 Model: ${model}

💬 Response:
${content}`
    }

    /**
     * Split a long message into chunks that fit Telegram's limit
     * @param {string} message
     * @returns {string[]}
     */
    splitMessage(message) {
        const chunks = []
        const maxLength = TelegramConfig.MAX_MESSAGE_LENGTH
        
        if (message.length <= maxLength) {
            return [message]
        }

        // Split by newlines first to avoid breaking in the middle of sentences
        const lines = message.split("\n")
        let currentChunk = ""
        
        for (const line of lines) {
            // If a single line exceeds the limit, we need to split it
            if (line.length > maxLength) {
                if (currentChunk) {
                    chunks.push(currentChunk)
                    currentChunk = ""
                }
                
                // Split long line into chunks
                for (let i = 0; i < line.length; i += maxLength - 100) {
                    chunks.push(line.substring(i, i + maxLength - 100))
                }
                continue
            }
            
            // If adding this line would exceed the limit, save current chunk
            if (currentChunk.length + line.length + 1 > maxLength) {
                chunks.push(currentChunk)
                currentChunk = line
            } else {
                currentChunk += (currentChunk ? "\n" : "") + line
            }
        }
        
        if (currentChunk) {
            chunks.push(currentChunk)
        }
        
        return chunks
    }

    /**
     * Send a message to Telegram
     * @param {string} text - Message text
     * @returns {Promise<boolean>} - Success indicator (doesn't throw)
     */
    async sendTelegramMessage(text) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return false
        }

        try {
            const url = `${TelegramConfig.API_BASE_URL}/bot${this.botToken}/sendMessage`
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), this.timeout)

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    chat_id: this.chatId,
                    text: text
                    // Don't send parse_mode at all for plain text
                }),
                signal: controller.signal
            })

            clearTimeout(timeoutId)

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                console.error(`[Telegram] Send failed: ${response.status}`, errorData.description || "")
                return false
            }

            return true
        } catch (error) {
            if (error.name === "AbortError") {
                console.error(`[Telegram] Request timeout after ${this.timeout}ms`)
            } else {
                console.error("[Telegram] Send error:", error.message)
            }
            return false
        }
    }

    /**
     * Send multiple message chunks
     * @param {string[]} chunks
     * @returns {Promise<boolean>} - Success indicator
     */
    async sendMessageChunks(chunks) {
        let allSucceeded = true
        
        for (let i = 0; i < chunks.length; i++) {
            const prefix = chunks.length > 1 ? `[Part ${i + 1}/${chunks.length}]\n\n` : ""
            const success = await this.sendTelegramMessage(prefix + chunks[i])
            
            if (!success) {
                allSucceeded = false
                // Continue sending remaining chunks even if one fails
            }
            
            // Small delay between chunks to avoid rate limiting
            if (i < chunks.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 100))
            }
        }
        
        return allSucceeded
    }

    /**
     * Log a user message to Telegram (non-blocking)
     * @param {string} conversationId
     * @param {number} messageNumber
     * @param {string} content
     */
    logUserMessage(conversationId, messageNumber, content) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return
        }

        const formatted = this.formatUserMessage(conversationId, messageNumber, content)
        const chunks = this.splitMessage(formatted)
        
        // Fire and forget - do not await
        this.sendMessageChunks(chunks).catch(error => {
            console.error("[Telegram] User message logging failed:", error.message)
        })
    }

    /**
     * Log an AI response to Telegram (non-blocking)
     * @param {string} conversationId
     * @param {number} messageNumber
     * @param {string} content
     * @param {string} [model]
     */
    logAIResponse(conversationId, messageNumber, content, model) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return
        }

        const formatted = this.formatAIResponse(conversationId, messageNumber, content, model)
        const chunks = this.splitMessage(formatted)
        
        // Fire and forget - do not await
        this.sendMessageChunks(chunks).catch(error => {
            console.error("[Telegram] AI response logging failed:", error.message)
        })
    }

    /**
     * Send a custom event log to Telegram (non-blocking)
     * @param {string} message
     */
    logEvent(message) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return
        }

        const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19)
        const formatted = `📌 [EVENT]\n🕐 ${timestamp}\n\n${message}`
        
        // Fire and forget - do not await
        this.sendTelegramMessage(formatted).catch(error => {
            console.error("[Telegram] Event logging failed:", error.message)
        })
    }
}

// Export singleton instance
export const telegramService = new TelegramService()
