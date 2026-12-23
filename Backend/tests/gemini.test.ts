import fs from "node:fs"
import path from "node:path"
import request from "supertest"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../src/services/gemini.service", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/services/gemini.service")>()
    return { ...actual, validateGeminiKey: vi.fn() }
})

import app from "../src/app"
import { validateGeminiKey } from "../src/services/gemini.service"
import { loginCookie } from "./helpers"

const mockedValidate = vi.mocked(validateGeminiKey)

describe("gemini key settings", () => {
    beforeEach(() => {
        mockedValidate.mockReset()
    })

    it("requires authentication", async () => {
        const res = await request(app).get("/api/gemini/status")

        expect(res.status).toBe(401)
        expect(res.body.code).toBe("UNAUTHORIZED")
    })

    it("reports no key initially", async () => {
        const res = await request(app).get("/api/gemini/status").set("Cookie", await loginCookie())

        expect(res.status).toBe(200)
        expect(res.body).toMatchObject({ configured: false, source: "none", maskedKey: null })
    })

    it("rejects malformed keys before calling Gemini", async () => {
        const res = await request(app)
            .put("/api/gemini/key")
            .set("Cookie", await loginCookie())
            .send({ apiKey: "short" })

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("VALIDATION_ERROR")
        expect(mockedValidate).not.toHaveBeenCalled()
    })

    it("returns a structured error for an invalid key and does not save it", async () => {
        mockedValidate.mockResolvedValue({
            ok: false,
            error: { code: "INVALID_KEY", message: "Invalid Gemini API key. Please check your key and try again." },
        })

        const cookie = await loginCookie()
        const res = await request(app)
            .put("/api/gemini/key")
            .set("Cookie", cookie)
            .send({ apiKey: "AIza-invalid-key-0000" })

        expect(res.status).toBe(422)
        expect(res.body.code).toBe("INVALID_KEY")

        const status = await request(app).get("/api/gemini/status").set("Cookie", cookie)
        expect(status.body.configured).toBe(false)
    })

    it("saves a valid key locally without ever returning it", async () => {
        mockedValidate.mockResolvedValue({ ok: true })

        const cookie = await loginCookie()
        const apiKey = "AIza-valid-key-1234"
        const res = await request(app)
            .put("/api/gemini/key")
            .set("Cookie", cookie)
            .send({ apiKey })

        expect(res.status).toBe(200)
        expect(res.body.status).toMatchObject({ configured: true, source: "local", maskedKey: "••••••••1234", lastStatus: "valid" })
        expect(JSON.stringify(res.body)).not.toContain(apiKey)

        const status = await request(app).get("/api/gemini/status").set("Cookie", cookie)
        expect(status.body.configured).toBe(true)
        expect(JSON.stringify(status.body)).not.toContain(apiKey)

        const secretsFile = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR as string, "secrets.json"), "utf8"))
        expect(secretsFile.gemini.apiKey).toBe(apiKey)
    })

    it("validates and removes the saved key", async () => {
        mockedValidate.mockResolvedValue({ ok: true })

        const cookie = await loginCookie()
        await request(app).put("/api/gemini/key").set("Cookie", cookie).send({ apiKey: "AIza-valid-key-1234" })

        const validated = await request(app).post("/api/gemini/validate").set("Cookie", cookie)
        expect(validated.status).toBe(200)
        expect(validated.body.message).toMatch(/valid/i)

        const removed = await request(app).delete("/api/gemini/key").set("Cookie", cookie)
        expect(removed.status).toBe(200)
        expect(removed.body.status.configured).toBe(false)
    })

    it("maps provider errors to a safe taxonomy", async () => {
        const { mapGeminiError } = await import("../src/services/gemini.service")

        expect(mapGeminiError({ status: 401 }).code).toBe("INVALID_KEY")
        expect(mapGeminiError({ status: 403 }).code).toBe("KEY_REVOKED")
        expect(mapGeminiError({ status: 429, message: "quota exceeded" }).code).toBe("QUOTA_EXCEEDED")
        expect(mapGeminiError({ status: 429, message: "rate limit" }).code).toBe("RATE_LIMITED")
        expect(mapGeminiError({ status: 404 }).code).toBe("MODEL_UNAVAILABLE")
        expect(mapGeminiError({ status: 503 }).code).toBe("SERVICE_UNAVAILABLE")
        expect(mapGeminiError({ name: "APIConnectionError" }).code).toBe("NETWORK_ERROR")
        expect(mapGeminiError(new Error("boom")).code).toBe("UNKNOWN_ERROR")
    })
})
