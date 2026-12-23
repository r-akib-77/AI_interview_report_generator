import crypto from "node:crypto"
import path from "node:path"
import { env } from "../config/env"
import { JsonStore } from "./jsonStore"

export interface InterviewQuestion {
    question: string
    intention: string
    answer: string
}

export interface SkillGap {
    skill: string
    severity: "low" | "medium" | "high"
}

export interface PreparationDay {
    day: number
    focus: string
    tasks: string[]
}

export interface StoredReport {
    _id: string
    user: string
    title: string
    jobDescription: string
    resume?: string
    selfDescription?: string
    matchScore?: number
    technicalQuestions: InterviewQuestion[]
    behavioralQuestions: InterviewQuestion[]
    skillGaps: SkillGap[]
    preparationPlan: PreparationDay[]
    createdAt: string
    updatedAt: string
}

export type ReportSummary = Pick<StoredReport, "_id" | "title" | "matchScore" | "createdAt">

type NewReport = Omit<StoredReport, "_id" | "createdAt" | "updatedAt">

interface ReportsFile {
    reports: StoredReport[]
}

const store = new JsonStore<ReportsFile>(path.join(env.dataDir, "reports.json"), { reports: [] })

export async function createReport(input: NewReport): Promise<StoredReport> {
    const now = new Date().toISOString()
    const report: StoredReport = {
        ...input,
        _id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
    }

    await store.update((current) => ({ ...current, reports: [ ...current.reports, report ] }))
    return report
}

export async function findReportByIdForUser(id: string, userId: string): Promise<StoredReport | undefined> {
    return (await store.read()).reports.find((report) => report._id === id && report.user === userId)
}

export async function listReportSummariesForUser(userId: string): Promise<ReportSummary[]> {
    return (await store.read()).reports
        .filter((report) => report.user === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(({ _id, title, matchScore, createdAt }) => ({ _id, title, matchScore, createdAt }))
}
