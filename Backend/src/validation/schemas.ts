import { z } from "zod"

export const loginSchema = z.object({
    email: z.string().trim().min(1, "Email or username is required").max(200),
    password: z.string().min(1, "Password is required").max(200),
})

export const registerSchema = z.object({
    username: z.string().trim().min(3, "Username must be at least 3 characters").max(40)
        .regex(/^[a-zA-Z0-9._-]+$/, "Username may only contain letters, numbers, dots, dashes and underscores"),
    email: z.string().trim().email("A valid email is required").max(200),
    password: z.string().min(8, "Password must be at least 8 characters").max(200),
})

export const geminiKeySchema = z.object({
    apiKey: z.string().trim().min(10, "Enter a valid Gemini API key").max(500),
})

export const interviewIdParamSchema = z.object({
    interviewId: z.string().trim().min(1).max(100),
})

export const interviewReportIdParamSchema = z.object({
    interviewReportId: z.string().trim().min(1).max(100),
})

export const createInterviewReportSchema = z.object({
    jobDescription: z.string().trim().min(1, "Job description is required").max(20000),
    selfDescription: z.string().trim().max(20000).optional().default(""),
})
