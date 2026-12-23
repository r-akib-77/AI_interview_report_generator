import type { Request, Response } from "express"
import { PDFParse } from "pdf-parse"
import { generateInterviewReport, generateResumePdf } from "../services/ai.service"
import { createReport, findReportByIdForUser, listReportSummariesForUser } from "../store/reportStore"
import { AppError } from "../utils/AppError"

function requireUser(req: Request) {
    if (!req.user) {
        throw new AppError(401, "Authentication required.", "UNAUTHORIZED")
    }

    return req.user
}

/**
 * @description Generate an interview report from a resume PDF and/or self description plus the job description.
 */
export async function generateInterviewReportController(req: Request, res: Response): Promise<void> {
    const user = requireUser(req)
    const { selfDescription, jobDescription } = req.body as { selfDescription: string; jobDescription: string }

    if (!req.file && !selfDescription) {
        throw new AppError(400, "Provide a resume PDF or a self-description.", "MISSING_CANDIDATE_INPUT")
    }

    let resumeContent = ""

    if (req.file) {
        try {
            const parsedPdf = await new PDFParse({ data: Uint8Array.from(req.file.buffer) }).getText()
            resumeContent = parsedPdf.text
        } catch {
            throw new AppError(400, "Could not read the uploaded PDF. Make sure it is a valid PDF file.", "INVALID_PDF")
        }
    }

    const interviewReportByAi = await generateInterviewReport({
        resume: resumeContent,
        selfDescription,
        jobDescription,
    })

    const interviewReport = await createReport({
        user: user.id,
        resume: resumeContent,
        selfDescription,
        jobDescription,
        ...interviewReportByAi,
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport,
    })
}

/**
 * @description Get one interview report owned by the current user.
 */
export async function getInterviewReportByIdController(req: Request, res: Response): Promise<void> {
    const user = requireUser(req)
    const { interviewId } = req.params as { interviewId: string }

    const interviewReport = await findReportByIdForUser(interviewId, user.id)

    if (!interviewReport) {
        res.status(404).json({ message: "Interview report not found." })
        return
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport,
    })
}

/**
 * @description Get all interview reports of the current user.
 */
export async function getAllInterviewReportsController(req: Request, res: Response): Promise<void> {
    const user = requireUser(req)
    const interviewReports = await listReportSummariesForUser(user.id)

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports,
    })
}

/**
 * @description Generate a tailored resume PDF for one of the current user's reports.
 */
export async function generateResumePdfController(req: Request, res: Response): Promise<void> {
    const user = requireUser(req)
    const { interviewReportId } = req.params as { interviewReportId: string }

    const interviewReport = await findReportByIdForUser(interviewReportId, user.id)

    if (!interviewReport) {
        res.status(404).json({ message: "Interview report not found." })
        return
    }

    const pdfBuffer = await generateResumePdf({
        resume: interviewReport.resume ?? "",
        jobDescription: interviewReport.jobDescription,
        selfDescription: interviewReport.selfDescription ?? "",
    })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
    })

    res.send(Buffer.from(pdfBuffer))
}
