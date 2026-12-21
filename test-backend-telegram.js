/**
 * Quick test to verify Telegram service is working in backend
 */

import fs from "node:fs"
import {telegramService} from "./services/telegram/telegram.service.js"

// Load .env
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

console.log("\n=== Backend Telegram Service Test ===\n")
console.log("Environment Variables:")
console.log(`  TELEGRAM_ENABLED: ${process.env.TELEGRAM_ENABLED}`)
console.log(`  TELEGRAM_BOT_TOKEN: ${process.env.TELEGRAM_BOT_TOKEN ? '***' + process.env.TELEGRAM_BOT_TOKEN.slice(-8) : '(not set)'}`)
console.log(`  TELEGRAM_CHAT_ID: ${process.env.TELEGRAM_CHAT_ID || '(not set)'}`)
console.log()

console.log("Testing service...")
console.log(`  Service enabled: ${telegramService.isEnabled()}`)
console.log()

if (telegramService.isEnabled()) {
    console.log("✅ Service is enabled! Sending test message...")
    
    const testConvId = `test-${Date.now()}`
    
    // Test user message
    telegramService.logUserMessage(testConvId, 1, "Test user message dari backend test script")
    console.log("   User message queued")
    
    // Wait a bit
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Test AI response
    telegramService.logAIResponse(testConvId, 1, "Test AI response dari backend test script", "test-model")
    console.log("   AI response queued")
    
    console.log()
    console.log("✅ Test complete! Check your Telegram for 2 messages:")
    console.log("   1. User message with 🗣️")
    console.log("   2. AI response with 🤖")
} else {
    console.log("❌ Service is NOT enabled")
    console.log()
    console.log("Troubleshooting:")
    console.log("1. Check .env file has TELEGRAM_ENABLED=true")
    console.log("2. Check TELEGRAM_BOT_TOKEN is set")
    console.log("3. Check TELEGRAM_CHAT_ID is set")
}

console.log()

// Wait for async operations
setTimeout(() => {
    process.exit(0)
}, 5000)
