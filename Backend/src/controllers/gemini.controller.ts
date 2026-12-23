import type { Request, Response } from "express"
import { env } from "../config/env"
import {
    getGeminiKey,
    getStoredGeminiSecret,
    markGeminiValidation,
    maskApiKey,
    removeGeminiKey,
    saveGeminiKey,
} from "../store/secretStore"
import { validateGeminiKey } from "../services/gemini.service"

async function buildStatus() {
    const secret = await getStoredGeminiSecret()
    const apiKey = await getGeminiKey()

    return {
        configured: Boolean(apiKey),
        source: env.geminiApiKey ? "environment" as const : secret?.apiKey ? "local" as const : "none" as const,
        maskedKey: apiKey ? maskApiKey(apiKey) : null,
        lastValidatedAt: secret?.lastValidatedAt ?? null,
        lastStatus: secret?.lastStatus ?? null,
        model: env.geminiModel,
    }
}

/**
 * @description Report whether a Gemini key is configured (never the key itself).
 */
export async function getGeminiStatusController(_req: Request, res: Response): Promise<void> {
    res.status(200).json(await buildStatus())
}

/**
 * @description Validate and store a Gemini API key.
 */
export async function saveGeminiKeyController(req: Request, res: Response): Promise<void> {
    const { apiKey } = req.body as { apiKey: string }
    const result = await validateGeminiKey(apiKey)

    if (!result.ok) {
        res.status(422).json({ message: result.error.message, code: result.error.code })
        return
    }

    await saveGeminiKey(apiKey)
    await markGeminiValidation("valid")

    res.status(200).json({
        message: "Gemini API key validated and saved.",
        status: await buildStatus(),
    })
}

/**
 * @description Re-validate the currently stored key.
 */
export async function validateStoredGeminiKeyController(_req: Request, res: Response): Promise<void> {
    const apiKey = await getGeminiKey()

    if (!apiKey) {
        res.status(400).json({ message: "No Gemini API key is configured.", code: "KEY_MISSING" })
        return
    }

    const result = await validateGeminiKey(apiKey)
    await markGeminiValidation(result.ok ? "valid" : "invalid")

    if (!result.ok) {
        res.status(422).json({ message: result.error.message, code: result.error.code })
        return
    }

    res.status(200).json({ message: "Gemini API key is valid.", status: await buildStatus() })
}

/**
 * @description Remove the locally stored Gemini API key.
 */
export async function deleteGeminiKeyController(_req: Request, res: Response): Promise<void> {
    await removeGeminiKey()

    res.status(200).json({
        message: "Gemini API key removed.",
        status: await buildStatus(),
    })
}
