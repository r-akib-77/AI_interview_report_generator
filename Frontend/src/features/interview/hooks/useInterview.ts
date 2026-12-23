import { useCallback, useContext, useEffect, useState } from "react"
import { useParams } from "react-router"
import { InterviewContext } from "../interview.context"
import { generateInterviewReport, getAllInterviewReports, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import type { GenerateReportInput } from "../services/interview.api"
import { getApiErrorMessage } from "../../../lib/api"

export const useInterview = () => {
    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { interviewId } = useParams<{ interviewId: string }>()
    const { loading, setLoading, report, setReport, reports, setReports } = context
    const [ error, setError ] = useState<string | null>(null)

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }: GenerateReportInput) => {
        setLoading(true)
        setError(null)

        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (err) {
            setError(getApiErrorMessage(err))
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReportById = useCallback(async (id: string) => {
        setLoading(true)
        setError(null)

        try {
            const response = await getInterviewReportById(id)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (err) {
            setError(getApiErrorMessage(err))
            return null
        } finally {
            setLoading(false)
        }
    }, [ setLoading, setReport ])

    const getReports = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
            return response.interviewReports
        } catch (err) {
            setError(getApiErrorMessage(err))
            return null
        } finally {
            setLoading(false)
        }
    }, [ setLoading, setReports ])

    const getResumePdf = async (interviewReportId: string) => {
        setLoading(true)
        setError(null)

        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch (err) {
            setError(getApiErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId, getReportById, getReports ])

    return { loading, error, report, reports, generateReport, getReportById, getReports, getResumePdf }
}
