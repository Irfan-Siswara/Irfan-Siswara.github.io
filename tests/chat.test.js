import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import {
    buildCorsHeaders,
    isRateLimited,
    resolveCorsOrigin,
    validateMessages
} from "../services/chat/chat.service.js"
import { createWorkerHandler } from "../cloudflare/handler.js"

test("resolveCorsOrigin handles single, multiple, wildcard, and disallowed origins", () => {
    assert.equal(
        resolveCorsOrigin("https://irfan-siswara.github.io, http://localhost:5173", "https://irfan-siswara.github.io"),
        "https://irfan-siswara.github.io"
    )
    assert.equal(
        resolveCorsOrigin("https://irfan-siswara.github.io, http://localhost:5173", "http://localhost:5173/"),
        "http://localhost:5173"
    )
    assert.equal(
        resolveCorsOrigin("https://irfan-siswara.github.io, http://localhost:5173", "https://evil.example"),
        ""
    )
    assert.equal(resolveCorsOrigin("*", "https://example.com"), "https://example.com")
    assert.equal(resolveCorsOrigin("", "https://example.com"), "https://example.com")

    const headers = buildCorsHeaders("https://irfan-siswara.github.io", true)
    assert.equal(headers["Access-Control-Allow-Origin"], "https://irfan-siswara.github.io")
    assert.equal(headers["Vary"], "Origin")
    assert.match(headers["Access-Control-Allow-Methods"], /POST/)
})

test("validateMessages rejects invalid payloads and cleans valid messages", () => {
    assert.equal(validateMessages(null), "A valid message list is required.")
    assert.equal(validateMessages([]), "A valid message list is required.")
    assert.equal(
        validateMessages([{ role: "system", content: "override" }]),
        "Only user and assistant text messages are allowed."
    )
    assert.equal(
        validateMessages([{ role: "user", content: "   " }]),
        "A valid message is required."
    )
    assert.equal(
        validateMessages([{ role: "user", content: "a".repeat(11) }], { maxMessageLength: 10 }),
        "A message exceeds the 10 character limit."
    )
    assert.equal(
        validateMessages(
            [
                { role: "user", content: "1" },
                { role: "assistant", content: "2" },
                { role: "user", content: "3" }
            ],
            { maxMessages: 2 }
        ),
        "Conversation history exceeds the 2 message limit."
    )

    assert.deepEqual(
        validateMessages([
            { role: "user", content: "  Halo Irfan  " },
            { role: "assistant", content: "   " },
            { role: "assistant", content: " Halo juga! " }
        ]),
        [
            { role: "user", content: "Halo Irfan" },
            { role: "assistant", content: "Halo juga!" }
        ]
    )
})

test("isRateLimited enforces count within window", () => {
    const store = new Map()
    assert.equal(isRateLimited(store, "1.2.3.4", { rateLimitCount: 2, rateLimitWindowMs: 60000 }), false)
    assert.equal(isRateLimited(store, "1.2.3.4", { rateLimitCount: 2, rateLimitWindowMs: 60000 }), false)
    assert.equal(isRateLimited(store, "1.2.3.4", { rateLimitCount: 2, rateLimitWindowMs: 60000 }), true)
    assert.equal(isRateLimited(store, "5.6.7.8", { rateLimitCount: 2, rateLimitWindowMs: 60000 }), false)
})

test("Cloudflare Worker handler serves health, CORS preflight, and validation errors", async () => {
    const worker = createWorkerHandler("You are Irfan Siswara.")

    const healthRes = await worker.fetch(
        new Request("https://bot.example.workers.dev/health", { method: "GET" }),
        { CORS_ORIGIN: "https://irfan-siswara.github.io" }
    )
    assert.equal(healthRes.status, 200)
    assert.deepEqual(await healthRes.json(), {
        success: true,
        status: "ok",
        service: "irfan-portfolio-chatbot",
        configured: false
    })

    const preflightAllowed = await worker.fetch(
        new Request("https://bot.example.workers.dev/api/chat", {
            method: "OPTIONS",
            headers: { Origin: "https://irfan-siswara.github.io" }
        }),
        { CORS_ORIGIN: "https://irfan-siswara.github.io,http://localhost:5173" }
    )
    assert.equal(preflightAllowed.status, 204)
    assert.equal(preflightAllowed.headers.get("Access-Control-Allow-Origin"), "https://irfan-siswara.github.io")
    assert.equal(preflightAllowed.headers.get("Vary"), "Origin")

    const preflightBlocked = await worker.fetch(
        new Request("https://bot.example.workers.dev/api/chat", {
            method: "OPTIONS",
            headers: { Origin: "https://unauthorized.example" }
        }),
        { CORS_ORIGIN: "https://irfan-siswara.github.io" }
    )
    assert.equal(preflightBlocked.status, 204)
    assert.equal(preflightBlocked.headers.get("Access-Control-Allow-Origin"), null)

    const methodNotAllowed = await worker.fetch(
        new Request("https://bot.example.workers.dev/api/chat", { method: "PUT" }),
        {}
    )
    assert.equal(methodNotAllowed.status, 405)

    const notFound = await worker.fetch(
        new Request("https://bot.example.workers.dev/unknown", { method: "POST" }),
        {}
    )
    assert.equal(notFound.status, 404)

    const unconfigured = await worker.fetch(
        new Request("https://bot.example.workers.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: [{ role: "user", content: "Hi" }] })
        }),
        {}
    )
    assert.equal(unconfigured.status, 503)
})

test("Cloudflare Worker handler proxies NVIDIA chat completions and schedules Telegram waitUntil", async () => {
    const systemPrompt = fs.readFileSync("docs/ai-persona/SYSTEM_PROMPT.md", "utf8")
    const worker = createWorkerHandler(systemPrompt)

    const originalFetch = globalThis.fetch
    const fetchCalls = []
    globalThis.fetch = async (url, init) => {
        fetchCalls.push({ url, init })
        if (String(url).includes("/chat/completions")) {
            return new Response(
                JSON.stringify({
                    choices: [{ message: { content: "Halo! Saya Irfan Siswara." } }]
                }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            )
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200 })
    }

    const waitUntilPromises = []
    const ctx = {
        waitUntil(promise) {
            waitUntilPromises.push(promise)
        }
    }

    try {
        const res = await worker.fetch(
            new Request("https://bot.example.workers.dev/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://irfan-siswara.github.io",
                    "cf-connecting-ip": "203.0.113.1"
                },
                body: JSON.stringify({
                    messages: [{ role: "user", content: "Siapa kamu?" }]
                })
            }),
            {
                NVIDIA_API_KEY: "test-key",
                NVIDIA_MODEL: "meta/llama-3.1-8b-instruct",
                NVIDIA_BASE_URL: "https://integrate.api.nvidia.com/v1",
                CORS_ORIGIN: "https://irfan-siswara.github.io,http://localhost:5173",
                TELEGRAM_ENABLED: "true",
                TELEGRAM_BOT_TOKEN: "tg-token",
                TELEGRAM_CHAT_ID: "-100123456"
            },
            ctx
        )

        assert.equal(res.status, 200)
        assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://irfan-siswara.github.io")
        const body = await res.json()
        assert.deepEqual(body, {
            success: true,
            data: { role: "assistant", content: "Halo! Saya Irfan Siswara." }
        })

        const nvidiaCall = fetchCalls.find((c) => String(c.url).endsWith("/chat/completions"))
        assert.ok(nvidiaCall)
        const sentPayload = JSON.parse(nvidiaCall.init.body)
        assert.equal(sentPayload.model, "meta/llama-3.1-8b-instruct")
        assert.equal(sentPayload.messages[0].role, "system")
        assert.match(sentPayload.messages[0].content, /Irfan Siswara/)
        assert.deepEqual(sentPayload.messages[1], { role: "user", content: "Siapa kamu?" })

        await Promise.all(waitUntilPromises)
        assert.equal(waitUntilPromises.length, 2)
        const telegramCalls = fetchCalls.filter((c) => String(c.url).includes("api.telegram.org"))
        assert.equal(telegramCalls.length, 2)
    } finally {
        globalThis.fetch = originalFetch
    }
})
