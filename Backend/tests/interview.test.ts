import request from "supertest"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../src/services/ai.service", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/services/ai.service")>()
    return { ...actual, generateInterviewReport: vi.fn(), generateResumePdf: vi.fn() }
})

import app from "../src/app"
import { generateInterviewReport, generateResumePdf } from "../src/services/ai.service"
import { createReport } from "../src/store/reportStore"
import { loginCookie } from "./helpers"

const mockedGenerate = vi.mocked(generateInterviewReport)
const mockedResume = vi.mocked(generateResumePdf)

const aiReport = {
    title: "Frontend Engineer",
    matchScore: 80,
    technicalQuestions: [ { question: "q", intention: "i", answer: "a" } ],
    behavioralQuestions: [],
    skillGaps: [ { skill: "Testing", severity: "medium" as const } ],
    preparationPlan: [ { day: 1, focus: "Basics", tasks: [ "read" ] } ],
}

describe("interview reports", () => {
    beforeEach(() => {
        mockedGenerate.mockReset()
        mockedResume.mockReset()
    })

    it("requires authentication", async () => {
        const res = await request(app).get("/api/interview/")
        expect(res.status).toBe(401)
    })

    it("validates the job description", async () => {
        const res = await request(app)
            .post("/api/interview/")
            .set("Cookie", await loginCookie())
            .field("selfDescription", "some experience")

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("VALIDATION_ERROR")
    })

    it("requires a resume or self description", async () => {
        const res = await request(app)
            .post("/api/interview/")
            .set("Cookie", await loginCookie())
            .field("jobDescription", "Build UIs")

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("MISSING_CANDIDATE_INPUT")
    })

    it("rejects non-PDF uploads", async () => {
        const res = await request(app)
            .post("/api/interview/")
            .set("Cookie", await loginCookie())
            .field("jobDescription", "Build UIs")
            .attach("resume", Buffer.from("not a pdf"), "resume.txt")

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("INVALID_FILE_TYPE")
    })

    it("rejects unreadable PDF content", async () => {
        const res = await request(app)
            .post("/api/interview/")
            .set("Cookie", await loginCookie())
            .field("jobDescription", "Build UIs")
            .attach("resume", Buffer.from("definitely not a pdf"), "resume.pdf")

        expect(res.status).toBe(400)
        expect(res.body.code).toBe("INVALID_PDF")
    })

    it("generates, lists and fetches a report", async () => {
        mockedGenerate.mockResolvedValue(aiReport)

        const cookie = await loginCookie()
        const created = await request(app)
            .post("/api/interview/")
            .set("Cookie", cookie)
            .field("jobDescription", "Build UIs")
            .field("selfDescription", "5 years React")

        expect(created.status).toBe(201)
        expect(created.body.interviewReport.title).toBe("Frontend Engineer")

        const id = created.body.interviewReport._id

        const list = await request(app).get("/api/interview/").set("Cookie", cookie)
        expect(list.status).toBe(200)
        expect(list.body.interviewReports).toHaveLength(1)
        expect(list.body.interviewReports[ 0 ]._id).toBe(id)

        const one = await request(app).get(`/api/interview/report/${id}`).set("Cookie", cookie)
        expect(one.status).toBe(200)
        expect(one.body.interviewReport.matchScore).toBe(80)
    })

    it("does not expose another user's report", async () => {
        const foreign = await createReport({
            user: "someone-else",
            title: "Foreign report",
            jobDescription: "secret",
            technicalQuestions: [],
            behavioralQuestions: [],
            skillGaps: [],
            preparationPlan: [],
        })

        const cookie = await loginCookie()

        expect((await request(app).get(`/api/interview/report/${foreign._id}`).set("Cookie", cookie)).status).toBe(404)
        expect((await request(app).post(`/api/interview/resume/pdf/${foreign._id}`).set("Cookie", cookie)).status).toBe(404)
    })

    it("downloads a resume PDF for an owned report", async () => {
        mockedGenerate.mockResolvedValue(aiReport)
        mockedResume.mockResolvedValue(new Uint8Array([ 37, 80, 68, 70 ]))

        const cookie = await loginCookie()
        const created = await request(app)
            .post("/api/interview/")
            .set("Cookie", cookie)
            .field("jobDescription", "Build UIs")
            .field("selfDescription", "5 years React")

        const res = await request(app)
            .post(`/api/interview/resume/pdf/${created.body.interviewReport._id}`)
            .set("Cookie", cookie)

        expect(res.status).toBe(200)
        expect(res.headers[ "content-type" ]).toContain("application/pdf")
    })

    it("returns JSON 404 for unknown routes", async () => {
        const res = await request(app).get("/api/unknown")

        expect(res.status).toBe(404)
        expect(res.body.code).toBe("NOT_FOUND")
    })
})
