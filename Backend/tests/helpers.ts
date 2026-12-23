import request from "supertest"
import app from "../src/app"
import { TEST_PASSWORD, TEST_USERNAME } from "./constants"

export async function loginCookie(): Promise<string> {
    const response = await request(app)
        .post("/api/auth/login")
        .send({ email: TEST_USERNAME, password: TEST_PASSWORD })

    if (response.status !== 200) {
        throw new Error(`Test login failed with status ${response.status}`)
    }

    return String(response.headers[ "set-cookie" ])
}
