import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import bcrypt from "bcryptjs"
import { afterAll, beforeEach } from "vitest"
import { TEST_PASSWORD, TEST_USERNAME } from "./constants"

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "interviewai-test-"))

process.env.NODE_ENV = "test"
process.env.JWT_SECRET = "test-jwt-secret"
process.env.AUTH_USERNAME = TEST_USERNAME
process.env.AUTH_PASSWORD_HASH = bcrypt.hashSync(TEST_PASSWORD, 4)
process.env.DATA_DIR = dataDir
process.env.CLIENT_ORIGIN = "http://localhost:5173"

beforeEach(() => {
    fs.rmSync(dataDir, { recursive: true, force: true })
    fs.mkdirSync(dataDir, { recursive: true })
})

afterAll(() => {
    fs.rmSync(dataDir, { recursive: true, force: true })
})
