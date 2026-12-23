import { z } from "zod"
import { zodToJsonSchema } from "zod-to-json-schema"
import puppeteer from "puppeteer"
import { env } from "../config/env"
import { getGeminiKey } from "../store/secretStore"
import { createGeminiClient, mapGeminiError } from "./gemini.service"
import { AppError } from "../utils/AppError"

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc."),
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc."),
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances"),
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc."),
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

export type InterviewReportAiOutput = z.infer<typeof interviewReportSchema>

/**
 * Calls Gemini with the locally configured key and parses a structured JSON response.
 */
async function generateStructuredContent<T>(schema: z.ZodType<T>, prompt: string): Promise<T> {
    const apiKey = await getGeminiKey()

    if (!apiKey) {
        throw new AppError(400, "No Gemini API key is configured. Add one in the Gemini API key section.", "GEMINI_KEY_MISSING")
    }

    try {
        const ai = await createGeminiClient(apiKey)

        const response = await ai.models.generateContent({
            model: env.geminiModel,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(schema),
            },
        })

        if (!response.text) {
            throw new AppError(502, "The Gemini model returned an empty response.", "GEMINI_EMPTY_RESPONSE")
        }

        return JSON.parse(response.text) as T
    } catch (error) {
        if (error instanceof AppError) throw error

        const mapped = mapGeminiError(error)
        throw new AppError(502, mapped.message, mapped.code)
    }
}

interface GenerateInterviewReportInput {
    resume: string
    selfDescription: string
    jobDescription: string
}

export async function generateInterviewReport({ resume, selfDescription, jobDescription }: GenerateInterviewReportInput): Promise<InterviewReportAiOutput> {
    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    return generateStructuredContent(interviewReportSchema, prompt)
}

async function generatePdfFromHtml(htmlContent: string): Promise<Uint8Array> {
    const browser = await puppeteer.launch()

    try {
        const page = await browser.newPage()
        // The HTML comes from a model: never execute its scripts.
        await page.setJavaScriptEnabled(false)
        await page.setContent(htmlContent, { waitUntil: "networkidle0" })

        return await page.pdf({
            format: "A4",
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm",
            },
        })
    } finally {
        await browser.close()
    }
}

interface GenerateResumePdfInput {
    resume: string
    selfDescription: string
    jobDescription: string
}

export async function generateResumePdf({ resume, selfDescription, jobDescription }: GenerateResumePdfInput): Promise<Uint8Array> {
    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer"),
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const jsonContent = await generateStructuredContent(resumePdfSchema, prompt)

    return generatePdfFromHtml(jsonContent.html)
}
