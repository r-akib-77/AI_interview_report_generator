import axios from "axios"
import type { InterviewReportResponse, InterviewReportsResponse } from "../../../types"

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true,
})

export interface GenerateReportInput {
    jobDescription: string
    selfDescription: string
    resumeFile?: File
}

/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }: GenerateReportInput): Promise<InterviewReportResponse> => {
    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) formData.append("resume", resumeFile)

    const response = await api.post<InterviewReportResponse>("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    })

    return response.data
}

/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId: string): Promise<InterviewReportResponse> => {
    const response = await api.get<InterviewReportResponse>(`/api/interview/report/${interviewId}`)
    return response.data
}

/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async (): Promise<InterviewReportsResponse> => {
    const response = await api.get<InterviewReportsResponse>("/api/interview/")
    return response.data
}

/**
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }: { interviewReportId: string }): Promise<Blob> => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`, null, {
        responseType: "blob",
    })

    return response.data as Blob
}
