import jwt from "jsonwebtoken"
import request from "supertest"
import { describe, expect, it } from "vitest"
import app from "../src/app"
import { TEST_PASSWORD, TEST_USERNAME } from "./constants"

const login = () => request(app).post("/api/auth/login").send({ email: TEST_USERNAME, password: TEST_PASSWORD })

describe("authentication", () => {
    it("rejects a wrong password without setting a cookie", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: TEST_USERNAME, password: "wrong-password" })

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("INVALID_CREDENTIALS")
        expect(res.headers[ "set-cookie" ]).toBeUndefined()
    })

    it("rejects an unknown user", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: "nobody@test.local", password: "whatever" })

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("INVALID_CREDENTIALS")
    })

    it("validates the request body", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: "" })

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("VALIDATION_ERROR")
    })

    it("logs in and sets a hardened cookie", async () => {
        const res = await login()

        expect(res.status).toBe(200)
        expect(res.body.user.username).toBe(TEST_USERNAME)

        const cookie = String(res.headers[ "set-cookie" ])
        expect(cookie).toContain("token=")
        expect(cookie).toContain("HttpOnly")
        expect(cookie).toContain("SameSite=Lax")
    })

    it("returns the current user for a valid session", async () => {
        const cookie = (await login()).headers[ "set-cookie" ]
        const res = await request(app).get("/api/auth/get-me").set("Cookie", cookie)

        expect(res.status).toBe(200)
        expect(res.body.user).toMatchObject({ id: "owner", username: TEST_USERNAME })
    })

    it("rejects requests without a session", async () => {
        const res = await request(app).get("/api/auth/get-me")

        expect(res.status).toBe(401)
        expect(res.body.code).toBe("UNAUTHORIZED")
    })

    it("rejects expired tokens", async () => {
        const expired = jwt.sign({ id: "owner", username: TEST_USERNAME }, process.env.JWT_SECRET as string, { expiresIn: -10 })

        const res = await request(app).get("/api/auth/get-me").set("Cookie", `token=${expired}`)

        expect(res.status).toBe(401)
        expect(res.body.code).toBe("INVALID_TOKEN")
    })

    it("clears the session cookie on logout", async () => {
        const cookie = (await login()).headers[ "set-cookie" ]
        const res = await request(app).get("/api/auth/logout").set("Cookie", cookie)

        expect(res.status).toBe(200)
        expect(String(res.headers[ "set-cookie" ])).toContain("token=;")
    })

    it("disables public registration by default", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ username: "newuser", email: "new@test.local", password: "password123" })

        expect(res.status).toBe(403)
        expect(res.body.code).toBe("REGISTRATION_DISABLED")
    })
})
