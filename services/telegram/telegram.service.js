/**
 * Telegram Bot Logging Service
 * 
 * Handles sending chat conversation logs to a Telegram group/channel.
 * This service is designed to be non-blocking and fault-tolerant.
 * Telegram failures MUST NOT interrupt the main chat functionality.
 */

import { TelegramConfig } from "./telegram.types.js"

const getProcessEnv = () => (typeof process !== "undefined" && process?.env ? process.env : {})

export class TelegramService {
    constructor(config = null) {
        // Don't initialize in constructor unless explicit config is provided - otherwise do it lazily on first use
        this._initialized = false
        this._explicitConfig = config
        this.botToken = null
        this.chatId = null
        this.enabled = false
        this.timeout = TelegramConfig.REQUEST_TIMEOUT_MS
    }
    
    /**
     * Initialize or re-initialize the service from explicit config or environment variables.
     * This is called automatically on first use.
     */
    _ensureInitialized() {
        if (this._initialized) return

        const source = this._explicitConfig || getProcessEnv()
        this.botToken = (source.TELEGRAM_BOT_TOKEN ?? source.botToken)?.toString().trim()
        this.chatId = (source.TELEGRAM_CHAT_ID ?? source.chatId)?.toString().trim()
        const rawEnabled = source.TELEGRAM_ENABLED ?? source.enabled
        this.enabled = rawEnabled === true || rawEnabled?.toString().trim() === "true"
        this.timeout = Number(source.TELEGRAM_TIMEOUT_MS ?? source.timeout ?? TelegramConfig.REQUEST_TIMEOUT_MS)
        
        if (this.enabled && (!this.botToken || !this.chatId)) {
            console.warn("[Telegram] TELEGRAM_ENABLED is true but credentials are missing. Logging will be disabled.")
            this.enabled = false
        }
        
        if (this.enabled && !this._explicitConfig) {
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
     * @returns {Promise<boolean>}
     */
    logUserMessage(conversationId, messageNumber, content) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return Promise.resolve(false)
        }

        const formatted = this.formatUserMessage(conversationId, messageNumber, content)
        const chunks = this.splitMessage(formatted)
        
        // Fire and forget in Node, or pass returned promise to ctx.waitUntil in Cloudflare Workers
        return this.sendMessageChunks(chunks).catch(error => {
            console.error("[Telegram] User message logging failed:", error.message)
            return false
        })
    }

    /**
     * Log an AI response to Telegram (non-blocking)
     * @param {string} conversationId
     * @param {number} messageNumber
     * @param {string} content
     * @param {string} [model]
     * @returns {Promise<boolean>}
     */
    logAIResponse(conversationId, messageNumber, content, model) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return Promise.resolve(false)
        }

        const formatted = this.formatAIResponse(conversationId, messageNumber, content, model)
        const chunks = this.splitMessage(formatted)
        
        // Fire and forget in Node, or pass returned promise to ctx.waitUntil in Cloudflare Workers
        return this.sendMessageChunks(chunks).catch(error => {
            console.error("[Telegram] AI response logging failed:", error.message)
            return false
        })
    }

    /**
     * Send a custom event log to Telegram (non-blocking)
     * @param {string} message
     * @returns {Promise<boolean>}
     */
    logEvent(message) {
        this._ensureInitialized()
        
        if (!this.isEnabled()) {
            return Promise.resolve(false)
        }

        const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19)
        const formatted = `📌 [EVENT]\n🕐 ${timestamp}\n\n${message}`
        
        // Fire and forget in Node, or pass returned promise to ctx.waitUntil in Cloudflare Workers
        return this.sendTelegramMessage(formatted).catch(error => {
            console.error("[Telegram] Event logging failed:", error.message)
            return false
        })
    }
}

/**
 * Create a request/env-scoped TelegramService instance (recommended for Cloudflare Workers).
 * @param {Record<string, unknown>} env
 * @returns {TelegramService}
 */
export const createTelegramService = (env) => new TelegramService(env)

// Export singleton instance for Node.js environments
export const telegramService = new TelegramService()
