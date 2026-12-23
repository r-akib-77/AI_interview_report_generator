import type { GoogleGenAI } from "@google/genai" with { "resolution-mode": "import" }
import { env } from "../config/env"

export type GeminiErrorCode =
    | "INVALID_KEY"
    | "KEY_REVOKED"
    | "QUOTA_EXCEEDED"
    | "RATE_LIMITED"
    | "MODEL_UNAVAILABLE"
    | "SERVICE_UNAVAILABLE"
    | "NETWORK_ERROR"
    | "UNKNOWN_ERROR"

export interface GeminiError {
    code: GeminiErrorCode
    message: string
}

interface GeminiErrorLike {
    name?: string
    status?: number
    message?: string
}

/**
 * Maps SDK/network errors to a small, safe taxonomy. Never includes the key
 * or raw provider payload in the message returned to a client.
 */
export function mapGeminiError(error: unknown): GeminiError {
    const err = (error ?? {}) as GeminiErrorLike
    const status = typeof err.status === "number" ? err.status : undefined
    const name = err.name ?? ""
    const raw = (err.message ?? "").toLowerCase()

    if (name.includes("Connection") || name.includes("Timeout")) {
        return {
            code: "NETWORK_ERROR",
            message: "Could not reach the Gemini API. Check your internet connection and try again.",
        }
    }

    if (status === 401) {
        return {
            code: "INVALID_KEY",
            message: "Invalid Gemini API key. Please check your key and try again.",
        }
    }

    if (status === 403) {
        return {
            code: "KEY_REVOKED",
            message: "The Gemini API key was rejected. It may be revoked or restricted, or the Generative Language API may be disabled for it.",
        }
    }

    if (status === 404) {
        return {
            code: "MODEL_UNAVAILABLE",
            message: `The configured Gemini model "${env.geminiModel}" is not available for this key.`,
        }
    }

    if (status === 429) {
        if (raw.includes("quota") || raw.includes("billing")) {
            return {
                code: "QUOTA_EXCEEDED",
                message: "Your Gemini API quota has been exceeded. Check your quota and billing in Google AI Studio.",
            }
        }

        return {
            code: "RATE_LIMITED",
            message: "Gemini rate limit reached. Wait a moment and try again.",
        }
    }

    if (status !== undefined && status >= 500) {
        return {
            code: "SERVICE_UNAVAILABLE",
            message: "The Gemini service is temporarily unavailable. Try again later.",
        }
    }

    if (status === 400) {
        if (raw.includes("api key") || raw.includes("api_key")) {
            return {
                code: "INVALID_KEY",
                message: "Invalid Gemini API key. Please check your key and try again.",
            }
        }

        return {
            code: "UNKNOWN_ERROR",
            message: "Gemini rejected the request. Check the configured model and your API key.",
        }
    }

    return {
        code: "UNKNOWN_ERROR",
        message: "Unexpected Gemini API error. Please try again.",
    }
}

export async function createGeminiClient(apiKey: string): Promise<GoogleGenAI> {
    const { GoogleGenAI } = await import("@google/genai")
    return new GoogleGenAI({ apiKey })
}

export type GeminiValidationResult = { ok: true } | { ok: false, error: GeminiError }

/**
 * Validates a key with a real API call (fetching the configured model).
 * This checks key validity and model availability without spending tokens.
 */
export async function validateGeminiKey(apiKey: string): Promise<GeminiValidationResult> {
    try {
        const ai = await createGeminiClient(apiKey)
        await ai.models.get({ model: env.geminiModel })
        return { ok: true }
    } catch (error) {
        return { ok: false, error: mapGeminiError(error) }
    }
}
