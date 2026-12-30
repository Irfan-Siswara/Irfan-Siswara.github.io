/**
 * Shared AI chatbot core logic (Web-Standard JS).
 * Compatible with both Node.js and Cloudflare Workers.
 */

export const DEFAULT_SYSTEM_PROMPT = `You are Irfan Siswara, a Full-Stack Developer and Computer Science student based in Karawang, West Java, Indonesia.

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

export const DEFAULT_NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"

const allowedClientRole = (role) => role === "user" || role === "assistant"

const normalizeOrigin = (origin) => (origin || "").trim().replace(/\/$/, "")

/**
 * Resolve the single Access-Control-Allow-Origin value for a request.
 * Returns "" when the request origin is disallowed.
 *
 * @param {string} allowedOrigin - Comma-separated allowed origins, "*", or "".
 * @param {string} requestOrigin - Incoming request Origin header.
 * @returns {string}
 */
export function resolveCorsOrigin(allowedOrigin, requestOrigin) {
    const reqOrigin = normalizeOrigin(requestOrigin)
    const allowedList = (allowedOrigin || "")
        .split(",")
        .map(normalizeOrigin)
        .filter(Boolean)

    if (allowedList.length === 0 || allowedList.includes("*")) {
        return reqOrigin || "*"
    }

    if (reqOrigin && allowedList.includes(reqOrigin)) {
        return reqOrigin
    }

    return ""
}

/**
 * Build CORS response headers for a resolved origin.
 *
 * @param {string} corsOrigin
 * @param {boolean} [includePreflight=false]
 * @returns {Record<string, string>}
 */
export function buildCorsHeaders(corsOrigin, includePreflight = false) {
    const headers = {}
    if (corsOrigin) {
        headers["Access-Control-Allow-Origin"] = corsOrigin
        if (corsOrigin !== "*") {
            headers["Vary"] = "Origin"
        }
    }
    if (includePreflight) {
        headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        headers["Access-Control-Allow-Headers"] = "Content-Type"
        headers["Access-Control-Max-Age"] = "86400"
    }
    return headers
}

/**
 * Track and enforce per-IP rate limits using a fixed time window.
 *
 * @param {Map<string, {startedAt: number, count: number}>} requestsByIp
 * @param {string} ip
 * @param {{rateLimitCount?: number, rateLimitWindowMs?: number}} [options]
 * @returns {boolean}
 */
export function isRateLimited(requestsByIp, ip, options = {}) {
    const rateLimitCount = Number(options.rateLimitCount || 20)
    const rateLimitWindowMs = Number(options.rateLimitWindowMs || 600000)
    const now = Date.now()

    if (requestsByIp.size > 500) {
        for (const [key, value] of requestsByIp.entries()) {
            if (now - value.startedAt >= rateLimitWindowMs) {
                requestsByIp.delete(key)
            }
        }
    }

    let entry = requestsByIp.get(ip)
    if (!entry || now - entry.startedAt >= rateLimitWindowMs) {
        entry = { startedAt: now, count: 0 }
    }
    entry.count++
    requestsByIp.set(ip, entry)
    return entry.count > rateLimitCount
}

/**
 * Validate and sanitize client conversation history.
 * Returns cleaned message objects or an error string.
 *
 * @param {unknown} messages
 * @param {{maxMessages?: number, maxMessageLength?: number}} [options]
 * @returns {Array<{role: "user"|"assistant", content: string}> | string}
 */
export function validateMessages(messages, options = {}) {
    const maxMessages = Number(options.maxMessages || 12)
    const maxMessageLength = Number(options.maxMessageLength || 4000)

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

/**
 * Call the upstream OpenAI-compatible NVIDIA chat completions endpoint.
 *
 * @param {Object} params
 * @param {string} [params.baseUrl]
 * @param {string} params.apiKey
 * @param {string} params.model
 * @param {string} params.systemPrompt
 * @param {Array<{role: string, content: string}>} params.messages
 * @param {number} [params.timeoutMs=30000]
 * @returns {Promise<{ok: true, status: 200, content: string} | {ok: false, status: number, error: string}>}
 */
export async function requestChatCompletion({
    baseUrl = DEFAULT_NVIDIA_BASE_URL,
    apiKey,
    model,
    systemPrompt,
    messages,
    timeoutMs = 30000
}) {
    const cleanBaseUrl = (baseUrl || DEFAULT_NVIDIA_BASE_URL).replace(/\/$/, "")
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), Number(timeoutMs || 30000))

    try {
        const upstream = await fetch(`${cleanBaseUrl}/chat/completions`, {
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
            return {
                ok: false,
                status: 502,
                error: "The AI service is temporarily unavailable."
            }
        }

        const content = result?.choices?.[0]?.message?.content
        if (typeof content !== "string" || !content.trim()) {
            return {
                ok: false,
                status: 502,
                error: "The AI service returned an empty response."
            }
        }

        return { ok: true, status: 200, content }
    } catch (error) {
        const isTimeout = error?.name === "AbortError"
        return {
            ok: false,
            status: isTimeout ? 504 : 502,
            error: isTimeout
                ? "The AI service took too long to respond."
                : "The AI service is temporarily unavailable."
        }
    } finally {
        clearTimeout(timeout)
    }
}
