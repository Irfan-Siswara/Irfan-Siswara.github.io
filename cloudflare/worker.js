import systemPrompt from "../docs/ai-persona/SYSTEM_PROMPT.md"
import { createWorkerHandler } from "./handler.js"

export default createWorkerHandler(systemPrompt)
