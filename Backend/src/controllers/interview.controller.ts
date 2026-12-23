import type { Request, Response } from "express"
import { PDFParse } from "pdf-parse"
import { generateInterviewReport, generateResumePdf } from "../services/ai.service"
import interviewReportModel from "../models/interviewReport.model"

/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
export async function generateInterViewReportController(req: Request, res: Response): Promise<void> {
    const { selfDescription = "", jobDescription = "" } = req.body as { selfDescription?: string; jobDescription?: string }

    let resumeContent = ""

    if (req.file) {
        const parsedPdf = await new PDFParse({ data: Uint8Array.from(req.file.buffer) }).getText()
        resumeContent = parsedPdf.text
    }

    const interviewReportByAi = await generateInterviewReport({
        resume: resumeContent,
        selfDescription,
        jobDescription,
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user?.id,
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
 * @description Controller to get interview report by interviewId.
 */
export async function getInterviewReportByIdController(req: Request, res: Response): Promise<void> {
    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user?.id })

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
 * @description Controller to get all interview reports of logged in user.
 */
export async function getAllInterviewReportsController(req: Request, res: Response): Promise<void> {
    const interviewReports = await interviewReportModel
        .find({ user: req.user?.id })
        .sort({ createdAt: -1 })
        .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports,
    })
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
export async function generateResumePdfController(req: Request, res: Response): Promise<void> {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if (!interviewReport) {
        res.status(404).json({ message: "Interview report not found." })
        return
    }

    const { resume = "", jobDescription, selfDescription = "" } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
    })

    res.send(Buffer.from(pdfBuffer))
}
