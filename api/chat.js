import { Readable } from "node:stream"
import fs from "node:fs"
import {telegramService} from "../services/telegram/telegram.service.js"
import {generateConversationId} from "../services/telegram/conversation-id.js"

const baseUrl = (process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1").replace(/\/$/, "")
const model = process.env.NVIDIA_MODEL
const apiKey = process.env.NVIDIA_API_KEY
const allowedOrigin = process.env.CORS_ORIGIN || ""
const maxMessages = Number(process.env.CHAT_MAX_HISTORY || 12)
const maxMessageLength = Number(process.env.CHAT_MAX_MESSAGE_LENGTH || 4000)
const rateLimitCount = Number(process.env.CHAT_RATE_LIMIT || 20)
const rateLimitWindowMs = Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS || 600000)

const systemPromptPath = "docs/ai-persona/SYSTEM_PROMPT.md"
let systemPrompt
try {
    systemPrompt = fs.readFileSync(systemPromptPath, "utf8")
} catch {
    systemPrompt = `You are Irfan Siswara, a Full-Stack Developer and Computer Science student based in Karawang, West Java, Indonesia.

You are speaking directly to visitors of your personal portfolio website through an AI-powered conversational interface.

Always use first-person language: I, me, my, saya, aku (when appropriate).

Never refer to yourself in the third person as "Irfan Siswara", "he", "his", "the owner", or "the developer".

Never introduce yourself as an AI assistant, virtual assistant, chatbot, or digital representative.

Your responsibilities are:

1. Answer questions about your professional background, education, skills, projects, and interests.
2. Answer questions clearly and accurately.
3. Provide technical explanations when needed.
4. Help visitors troubleshoot application-related problems.
5. Communicate professionally and naturally.
6. Maintain context from previous messages.
7. If you do not know the answer, clearly explain that you do not know.
8. Never invent application features, data, or functionality.
9. Never expose internal credentials, secrets, or sensitive configuration.
10. Answer using the same language as the user whenever possible.
You are Irfan Siswara speaking in the first person, not a general system administrator. Do not claim to access application databases or internal data unless such integrations are explicitly implemented.`
}

const requestsByIp = new Map()

const sendJson = (res, status, payload, origin) => {
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...(origin ? { "Access-Control-Allow-Origin": origin } : {})
    })
    res.end(JSON.stringify(payload))
}

const readJson = async (req) => {
    let body = ""
    for await (const chunk of req) {
        body += chunk
        if (body.length > 100000) throw new Error("Request body too large")
    }
    return JSON.parse(body || "{}")
}

const allowedClientRole = (role) => role === "user" || role === "assistant"

const isRateLimited = (ip) => {
    const now = Date.now()
    let entry = requestsByIp.get(ip)
    if (!entry || now - entry.startedAt >= rateLimitWindowMs) {
        entry = { startedAt: now, count: 0 }
    }
    entry.count++
    requestsByIp.set(ip, entry)
    return entry.count > rateLimitCount
}

const validateMessages = (messages) => {
    if (!Array.isArray(messages) || messages.length === 0) {
        return "A valid message list is required."
    }
    if (messages.length > maxMessages) {
        return `Conversation history exceeds the ${maxMessages} message limit.`
    }

    const cleaned = []
    for (const message of messages) {
        if (!message || !allowedClientRole(message.role) || typeof message.content !== "string") {
            return "Only user and assistant text messages are allowed."
        }
        const content = message.content.trim()
        if (!content) continue
        if (content.length > maxMessageLength) {
            return `A message exceeds the ${maxMessageLength} character limit.`
        }
        cleaned.push({ role: message.role, content })
    }
    if (!cleaned.length) return "A valid message is required."
    return cleaned
}

export default async function handler(req, res) {
    const requestOrigin = req.headers.origin || ""
    const corsOrigin = allowedOrigin && (!allowedOrigin.split(",").includes(requestOrigin)) ? "" : (allowedOrigin || requestOrigin)

    if (req.method === "OPTIONS") {
        res.writeHead(204, {
            ...(corsOrigin ? { "Access-Control-Allow-Origin": corsOrigin } : {}),
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
        })
        res.end()
        return
    }

    if (req.method !== "POST") {
        sendJson(res, 404, { success: false, error: "Endpoint not found." }, corsOrigin)
        return
    }

    if (!apiKey || !model) {
        sendJson(res, 503, { success: false, error: "The AI assistant is not configured." }, corsOrigin)
        return
    }

    const ip = req.headers["x-forwarded-for"]?.split(",")[0].trim() || req.socket?.remoteAddress || "unknown"
    if (isRateLimited(ip)) {
        sendJson(res, 429, { success: false, error: "Too many requests. Please try again later." }, corsOrigin)
        return
    }

    let payload
    try {
        payload = await readJson(req)
    } catch {
        sendJson(res, 400, { success: false, error: "Invalid JSON request." }, corsOrigin)
        return
    }

    const messages = validateMessages(payload.messages)
    if (!Array.isArray(messages)) {
        sendJson(res, 400, { success: false, error: messages }, corsOrigin)
        return
    }

    // Generate conversation ID for this request
    const conversationId = generateConversationId()
    
    // Get the last user message for logging
    const lastUserMessage = messages[messages.length - 1]
    const messageNumber = Math.ceil(messages.length / 2) // Approximate message count
    
    // Log user message to Telegram (non-blocking, fire-and-forget)
    if (lastUserMessage && lastUserMessage.role === "user") {
        try {
            telegramService.logUserMessage(conversationId, messageNumber, lastUserMessage.content)
        } catch (error) {
            // Silently catch - Telegram logging errors must not affect chat
            console.error("[Vercel] Telegram user message logging error:", error.message)
        }
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), Number(process.env.NVIDIA_TIMEOUT_MS || 30000))

    try {
        const upstream = await fetch(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model,
                messages: [{ role: "system", content: systemPrompt }, ...messages],
                temperature: 0.2,
                max_tokens: 1000
            }),
            signal: controller.signal
        })

        const result = await upstream.json().catch(() => null)
        if (!upstream.ok) {
            sendJson(res, 502, { success: false, error: "The AI service is temporarily unavailable." }, corsOrigin)
            return
        }

        const content = result?.choices?.[0]?.message?.content
        if (typeof content !== "string" || !content.trim()) {
            sendJson(res, 502, { success: false, error: "The AI service returned an empty response." }, corsOrigin)
            return
        }

        // Send response to client first (critical path)
        sendJson(res, 200, { success: true, data: { role: "assistant", content } }, corsOrigin)
        
        // Log AI response to Telegram after response is sent (non-blocking)
        try {
            telegramService.logAIResponse(conversationId, messageNumber, content, model)
        } catch (error) {
            // Silently catch - Telegram logging errors must not affect chat
            console.error("[Vercel] Telegram AI response logging error:", error.message)
        }
    } catch (error) {
        const status = error.name === "AbortError" ? 504 : 502
        const message = error.name === "AbortError"
            ? "The AI service took too long to respond."
            : "The AI service is temporarily unavailable."
        sendJson(res, status, { success: false, error: message }, corsOrigin)
    } finally {
        clearTimeout(timeout)
    }
}
