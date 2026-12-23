import "dotenv/config"
import path from "node:path"

function fail(message: string): never {
    const fullMessage = `[config] ${message}`

    if (process.env.NODE_ENV === "test") {
        throw new Error(fullMessage)
    }

    console.error(`\n${fullMessage}\n`)
    process.exit(1)
}

function required(name: string): string {
    const value = process.env[ name ]?.trim()

    if (!value) {
        fail(`Missing required environment variable "${name}". Copy Backend/.env.example to Backend/.env and fill it in.`)
    }

    return value
}

const port = Number(process.env.PORT ?? 3000)

if (!Number.isInteger(port) || port <= 0) {
    fail(`Invalid PORT "${process.env.PORT}". It must be a positive integer.`)
}

export const env = {
    nodeEnv: process.env.NODE_ENV ?? "development",
    isProduction: process.env.NODE_ENV === "production",
    port,
    host: process.env.HOST?.trim() || "127.0.0.1",
    clientOrigin: process.env.CLIENT_ORIGIN?.trim() || "http://localhost:5173",
    jwtSecret: required("JWT_SECRET"),
    authUsername: required("AUTH_USERNAME"),
    authPasswordHash: required("AUTH_PASSWORD_HASH"),
    allowRegistration: process.env.ALLOW_REGISTRATION === "true",
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || undefined,
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview",
    dataDir: process.env.DATA_DIR?.trim() ? path.resolve(process.env.DATA_DIR) : path.resolve(process.cwd(), ".data"),
} as const

export const AUTH_TOKEN_TTL = "8h"
export const AUTH_COOKIE_MAX_AGE = 8 * 60 * 60 * 1000
