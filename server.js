import http from "node:http"
import { Readable } from "node:stream"
import fs from "node:fs"
import {
    DEFAULT_NVIDIA_BASE_URL,
    DEFAULT_SYSTEM_PROMPT,
    buildCorsHeaders,
    isRateLimited,
    requestChatCompletion,
    resolveCorsOrigin,
    validateMessages
} from "./services/chat/chat.service.js"
import { telegramService } from "./services/telegram/telegram.service.js"
import { generateConversationId } from "./services/telegram/conversation-id.js"

if (fs.existsSync(".env")) {
    for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const separator = trimmed.indexOf("=")
        if (separator === -1) continue
        const key = trimmed.slice(0, separator).trim()
        const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "")
        if (!(key in process.env)) process.env[key] = value
    }
}

const port = Number(process.env.PORT || 8787)
const baseUrl = (process.env.NVIDIA_BASE_URL || DEFAULT_NVIDIA_BASE_URL).replace(/\/$/, "")
const model = process.env.NVIDIA_MODEL
const apiKey = process.env.NVIDIA_API_KEY
const allowedOrigin = process.env.CORS_ORIGIN || ""
const maxMessages = Number(process.env.CHAT_MAX_HISTORY || 12)
const maxMessageLength = Number(process.env.CHAT_MAX_MESSAGE_LENGTH || 4000)
const rateLimitCount = Number(process.env.CHAT_RATE_LIMIT || 20)
const rateLimitWindowMs = Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS || 600000)

const systemPromptPath = "docs/ai-persona/SYSTEM_PROMPT.md"
let systemPrompt = DEFAULT_SYSTEM_PROMPT
try {
    systemPrompt = fs.readFileSync(systemPromptPath, "utf8")
} catch {
    // Fallback to DEFAULT_SYSTEM_PROMPT
}

const requestsByIp = new Map()

const sendJson = (response, status, payload, corsOrigin) => {
    response.statusCode = status
    response.setHeader("Content-Type", "application/json; charset=utf-8")
    response.setHeader("Cache-Control", "no-store")
    for (const [key, value] of Object.entries(buildCorsHeaders(corsOrigin))) {
        response.setHeader(key, value)
    }
    response.end(JSON.stringify(payload))
}

const readJson = async (request) => {
    let body = ""
    for await (const chunk of Readable.from(request)) {
        body += chunk
        if (body.length > 100000) throw new Error("Request body too large")
    }
    return JSON.parse(body || "{}")
}

const server = http.createServer(async (request, response) => {
    const requestOrigin = request.headers.origin || ""
    const corsOrigin = resolveCorsOrigin(allowedOrigin, requestOrigin)

    if (request.method === "OPTIONS") {
        response.statusCode = 204
        for (const [key, value] of Object.entries(buildCorsHeaders(corsOrigin, true))) {
            response.setHeader(key, value)
        }
        response.end()
        return
    }

    if (request.url !== "/api/chat" || request.method !== "POST") {
        sendJson(response, 404, { success: false, error: "Endpoint not found." }, corsOrigin)
        return
    }

    const ip = request.headers["x-forwarded-for"]?.split(",")[0].trim() || request.socket.remoteAddress || "unknown"
    if (isRateLimited(requestsByIp, ip, { rateLimitCount, rateLimitWindowMs })) {
        sendJson(response, 429, { success: false, error: "Too many requests. Please try again later." }, corsOrigin)
        return
    }

    let payload
    try {
        payload = await readJson(request)
    } catch {
        sendJson(response, 400, { success: false, error: "Invalid JSON request." }, corsOrigin)
        return
    }

    const messages = validateMessages(payload.messages, { maxMessages, maxMessageLength })
    if (!Array.isArray(messages)) {
        sendJson(response, 400, { success: false, error: messages }, corsOrigin)
        return
    }

    if (!apiKey || !model) {
        sendJson(response, 503, { success: false, error: "The AI assistant is not configured." }, corsOrigin)
        return
    }

    const conversationId = generateConversationId()
    const lastUserMessage = messages[messages.length - 1]
    const messageNumber = Math.ceil(messages.length / 2)

    if (lastUserMessage && lastUserMessage.role === "user") {
        try {
            telegramService.logUserMessage(conversationId, messageNumber, lastUserMessage.content)
        } catch (error) {
            console.error("[Server] Telegram user message logging error:", error.message)
        }
    }

    const result = await requestChatCompletion({
        baseUrl,
        apiKey,
        model,
        systemPrompt,
        messages,
        timeoutMs: process.env.NVIDIA_TIMEOUT_MS
    })

    if (!result.ok) {
        sendJson(response, result.status, { success: false, error: result.error }, corsOrigin)
        return
    }

    sendJson(response, 200, { success: true, data: { role: "assistant", content: result.content } }, corsOrigin)

    try {
        telegramService.logAIResponse(conversationId, messageNumber, result.content, model)
    } catch (error) {
        console.error("[Server] Telegram AI response logging error:", error.message)
    }
})

server.listen(port, () => {
    console.log(`AI chatbot backend listening on http://127.0.0.1:${port}`)
})
