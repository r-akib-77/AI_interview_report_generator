import path from "node:path"
import { env } from "../config/env"
import { JsonStore } from "./jsonStore"

export interface GeminiSecret {
    apiKey: string
    updatedAt: string
    lastValidatedAt?: string
    lastStatus?: "valid" | "invalid"
}

interface SecretsFile {
    gemini?: GeminiSecret
}

const store = new JsonStore<SecretsFile>(path.join(env.dataDir, "secrets.json"), {})

export const maskApiKey = (apiKey: string): string =>
    apiKey.length <= 4 ? "••••" : `••••••••${apiKey.slice(-4)}`

/** Environment override wins; otherwise the locally stored key is used. */
export async function getGeminiKey(): Promise<string | undefined> {
    return env.geminiApiKey ?? (await store.read()).gemini?.apiKey
}

export async function getStoredGeminiSecret(): Promise<GeminiSecret | undefined> {
    return (await store.read()).gemini
}

export async function saveGeminiKey(apiKey: string): Promise<GeminiSecret> {
    const secret: GeminiSecret = {
        apiKey,
        updatedAt: new Date().toISOString(),
    }

    await store.update((current) => ({ ...current, gemini: secret }))
    return secret
}

export async function markGeminiValidation(status: "valid" | "invalid"): Promise<void> {
    await store.update((current) => {
        if (!current.gemini) return current

        return {
            ...current,
            gemini: {
                ...current.gemini,
                lastValidatedAt: new Date().toISOString(),
                lastStatus: status,
            },
        }
    })
}

export async function removeGeminiKey(): Promise<void> {
    await store.update((current) => {
        const { gemini: _gemini, ...rest } = current
        return rest
    })
}
