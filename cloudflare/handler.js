import {
    DEFAULT_NVIDIA_BASE_URL,
    DEFAULT_SYSTEM_PROMPT,
    buildCorsHeaders,
    isRateLimited,
    requestChatCompletion,
    resolveCorsOrigin,
    validateMessages
} from "../services/chat/chat.service.js"
import { createTelegramService } from "../services/telegram/telegram.service.js"
import { generateConversationId } from "../services/telegram/conversation-id.js"

const CHAT_PATHS = new Set(["/", "/api/chat", "/chat"])
const HEALTH_PATHS = new Set(["/", "/health", "/api/chat/health"])
const MAX_BODY_CHARS = 100000

const jsonResponse = (status, payload, corsOrigin) =>
    new Response(JSON.stringify(payload), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            ...buildCorsHeaders(corsOrigin)
        }
    })

const scheduleBackground = (ctx, promise) => {
    if (promise && typeof ctx?.waitUntil === "function") {
        ctx.waitUntil(promise)
    }
}

/**
 * Create a Cloudflare Worker fetch handler with an injected system prompt.
 *
 * @param {string} [systemPrompt]
 * @returns {{ fetch: (request: Request, env?: Record<string, string>, ctx?: ExecutionContext) => Promise<Response> }}
 */
export function createWorkerHandler(systemPrompt = DEFAULT_SYSTEM_PROMPT) {
    const resolvedSystemPrompt = typeof systemPrompt === "string" && systemPrompt.trim()
        ? systemPrompt
        : DEFAULT_SYSTEM_PROMPT
    const requestsByIp = new Map()

    return {
        async fetch(request, env = {}, ctx) {
            const url = new URL(request.url)
            const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname
            const requestOrigin = request.headers.get("Origin") || ""
            const corsOrigin = resolveCorsOrigin(env.CORS_ORIGIN || "", requestOrigin)

            if (request.method === "OPTIONS") {
                if (!CHAT_PATHS.has(pathname) && !HEALTH_PATHS.has(pathname)) {
                    return jsonResponse(404, { success: false, error: "Endpoint not found." }, corsOrigin)
                }
                return new Response(null, {
                    status: 204,
                    headers: buildCorsHeaders(corsOrigin, true)
                })
            }

            if (request.method === "GET" && HEALTH_PATHS.has(pathname)) {
                return jsonResponse(
                    200,
                    {
                        success: true,
                        status: "ok",
                        service: "irfan-portfolio-chatbot",
                        configured: Boolean(env.NVIDIA_API_KEY && env.NVIDIA_MODEL)
                    },
                    corsOrigin
                )
            }

            if (!CHAT_PATHS.has(pathname)) {
                return jsonResponse(404, { success: false, error: "Endpoint not found." }, corsOrigin)
            }

            if (request.method !== "POST") {
                return jsonResponse(405, { success: false, error: "Method not allowed. Use POST." }, corsOrigin)
            }

            const apiKey = env.NVIDIA_API_KEY
            const model = env.NVIDIA_MODEL
            if (!apiKey || !model) {
                return jsonResponse(503, { success: false, error: "The AI assistant is not configured." }, corsOrigin)
            }

            const ip =
                request.headers.get("cf-connecting-ip") ||
                request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
                "unknown"

            if (
                isRateLimited(requestsByIp, ip, {
                    rateLimitCount: env.CHAT_RATE_LIMIT,
                    rateLimitWindowMs: env.CHAT_RATE_LIMIT_WINDOW_MS
                })
            ) {
                return jsonResponse(429, { success: false, error: "Too many requests. Please try again later." }, corsOrigin)
            }

            const contentLength = Number(request.headers.get("content-length") || 0)
            if (contentLength > MAX_BODY_CHARS) {
                return jsonResponse(413, { success: false, error: "Request body too large." }, corsOrigin)
            }

            let payload
            try {
                const rawBody = await request.text()
                if (rawBody.length > MAX_BODY_CHARS) {
                    return jsonResponse(413, { success: false, error: "Request body too large." }, corsOrigin)
                }
                payload = JSON.parse(rawBody || "{}")
            } catch {
                return jsonResponse(400, { success: false, error: "Invalid JSON request." }, corsOrigin)
            }

            const messages = validateMessages(payload?.messages, {
                maxMessages: env.CHAT_MAX_HISTORY,
                maxMessageLength: env.CHAT_MAX_MESSAGE_LENGTH
            })
            if (!Array.isArray(messages)) {
                return jsonResponse(400, { success: false, error: messages }, corsOrigin)
            }

            const conversationId = generateConversationId()
            const lastUserMessage = messages[messages.length - 1]
            const messageNumber = Math.ceil(messages.length / 2)
            const telegram = createTelegramService(env)

            if (lastUserMessage && lastUserMessage.role === "user") {
                try {
                    scheduleBackground(
                        ctx,
                        telegram.logUserMessage(conversationId, messageNumber, lastUserMessage.content)
                    )
                } catch (error) {
                    console.error(JSON.stringify({
                        level: "error",
                        component: "telegram",
                        phase: "user_message_log",
                        conversationId,
                        error: error?.message || "Unknown error"
                    }))
                }
            }

            const result = await requestChatCompletion({
                baseUrl: env.NVIDIA_BASE_URL || DEFAULT_NVIDIA_BASE_URL,
                apiKey,
                model,
                systemPrompt: resolvedSystemPrompt,
                messages,
                timeoutMs: env.NVIDIA_TIMEOUT_MS
            })

            if (!result.ok) {
                return jsonResponse(result.status, { success: false, error: result.error }, corsOrigin)
            }

            try {
                scheduleBackground(
                    ctx,
                    telegram.logAIResponse(conversationId, messageNumber, result.content, model)
                )
            } catch (error) {
                console.error(JSON.stringify({
                    level: "error",
                    component: "telegram",
                    phase: "ai_response_log",
                    conversationId,
                    error: error?.message || "Unknown error"
                }))
            }

            return jsonResponse(
                200,
                {
                    success: true,
                    data: { role: "assistant", content: result.content }
                },
                corsOrigin
            )
        }
    }
}
