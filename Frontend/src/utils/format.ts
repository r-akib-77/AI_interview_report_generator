export const scoreClass = (score: number) =>
    score >= 80 ? "score--high" : score >= 60 ? "score--mid" : "score--low"

export const formatReportDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })

export const scoreLabel = (score: number) =>
    score >= 80 ? "Strong match for this role" : score >= 60 ? "Promising match - close the gaps" : "Stretch role - prep carefully"
