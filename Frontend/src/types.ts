export interface User {
    id: string
    username: string
    email: string
}

export interface Question {
    question: string
    intention: string
    answer: string
}

export type SkillSeverity = "low" | "medium" | "high"

export interface SkillGap {
    skill: string
    severity: SkillSeverity
}

export interface PreparationDay {
    day: number
    focus: string
    tasks: string[]
}

export interface InterviewReport {
    _id: string
    title: string
    matchScore: number
    technicalQuestions: Question[]
    behavioralQuestions: Question[]
    skillGaps: SkillGap[]
    preparationPlan: PreparationDay[]
    createdAt: string
    updatedAt?: string
    resume?: string
    selfDescription?: string
    jobDescription?: string
}

export type InterviewReportSummary = Pick<InterviewReport, "_id" | "title" | "matchScore" | "createdAt">

export interface AuthResponse {
    message: string
    user: User
}

export interface InterviewReportResponse {
    message: string
    interviewReport: InterviewReport
}

export interface InterviewReportsResponse {
    message: string
    interviewReports: InterviewReportSummary[]
}
