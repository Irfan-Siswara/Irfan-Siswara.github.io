/**
 * Telegram Service Test Script
 * 
 * Run this script to test your Telegram bot configuration:
 * node services/telegram/test-telegram.js
 */

import fs from "node:fs"
import {telegramService} from "./telegram.service.js"

// Load environment variables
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

console.log("=== Telegram Service Test ===\n")

// Check configuration
console.log("Configuration:")
console.log(`  TELEGRAM_ENABLED: ${process.env.TELEGRAM_ENABLED}`)
console.log(`  TELEGRAM_BOT_TOKEN: ${process.env.TELEGRAM_BOT_TOKEN ? "***" + process.env.TELEGRAM_BOT_TOKEN.slice(-8) : "(not set)"}`)
console.log(`  TELEGRAM_CHAT_ID: ${process.env.TELEGRAM_CHAT_ID || "(not set)"}`)
console.log(`  TELEGRAM_TIMEOUT_MS: ${process.env.TELEGRAM_TIMEOUT_MS || "5000 (default)"}`)
console.log()

if (!telegramService.isEnabled()) {
    console.log("❌ Telegram service is NOT enabled or not configured properly.")
    console.log("\nTo enable Telegram logging:")
    console.log("1. Set TELEGRAM_ENABLED=true in your .env file")
    console.log("2. Set TELEGRAM_BOT_TOKEN from @BotFather")
    console.log("3. Set TELEGRAM_CHAT_ID for your private group")
    console.log("\nSee docs/TELEGRAM_CHAT_LOGGING.md for setup instructions.")
    process.exit(0)
}

console.log("✅ Telegram service is enabled\n")

// Test 1: Send a test user message
console.log("Test 1: Sending test user message...")
telegramService.logUserMessage(
    "test-conv-" + Date.now(),
    1,
    "This is a test user message from the Telegram service test script."
)
console.log("  Message queued (check your Telegram group in a few seconds)")

// Wait a bit
await new Promise(resolve => setTimeout(resolve, 2000))

// Test 2: Send a test AI response
console.log("\nTest 2: Sending test AI response...")
telegramService.logAIResponse(
    "test-conv-" + Date.now(),
    1,
    "This is a test AI response from the Telegram service test script. It demonstrates how AI responses are formatted and sent to your Telegram group.",
    "test-model"
)
console.log("  Message queued (check your Telegram group in a few seconds)")

// Wait a bit
await new Promise(resolve => setTimeout(resolve, 2000))

// Test 3: Send a long message
console.log("\nTest 3: Sending a long message (to test splitting)...")
const longMessage = "This is a very long message. ".repeat(200) // ~6000 characters
telegramService.logUserMessage(
    "test-conv-" + Date.now(),
    2,
    longMessage
)
console.log("  Long message queued (should be split into multiple parts)")

// Wait a bit
await new Promise(resolve => setTimeout(resolve, 2000))

// Test 4: Send a custom event
console.log("\nTest 4: Sending a custom event log...")
telegramService.logEvent("Test script completed successfully! All Telegram logging features are working.")
console.log("  Event queued")

console.log("\n=== Tests Complete ===")
console.log("\nCheck your Telegram group for the following:")
console.log("  1. A user message with emoji 🗣️")
console.log("  2. An AI response with emoji 🤖")
console.log("  3. A long message split into multiple parts")
console.log("  4. An event log with emoji 📌")
console.log("\nIf messages don't appear:")
console.log("  - Check that your bot is added to the group")
console.log("  - Verify TELEGRAM_CHAT_ID is correct (including negative sign for groups)")
console.log("  - Check backend console for error messages")
console.log("  - See docs/TELEGRAM_CHAT_LOGGING.md for troubleshooting")

// Give time for async operations to complete
setTimeout(() => {
    process.exit(0)
}, 5000)
