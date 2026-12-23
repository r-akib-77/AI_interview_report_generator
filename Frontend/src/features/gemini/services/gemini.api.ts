import { api } from "../../../lib/api"

export interface GeminiStatus {
    configured: boolean
    source: "environment" | "local" | "none"
    maskedKey: string | null
    lastValidatedAt: string | null
    lastStatus: "valid" | "invalid" | null
    model: string
}

export interface GeminiMutationResponse {
    message: string
    status: GeminiStatus
}

export const getGeminiStatus = async (): Promise<GeminiStatus> => {
    const response = await api.get<GeminiStatus>("/api/gemini/status")
    return response.data
}

export const saveGeminiKey = async (apiKey: string): Promise<GeminiMutationResponse> => {
    const response = await api.put<GeminiMutationResponse>("/api/gemini/key", { apiKey })
    return response.data
}

export const validateSavedGeminiKey = async (): Promise<GeminiMutationResponse> => {
    const response = await api.post<GeminiMutationResponse>("/api/gemini/validate")
    return response.data
}

export const deleteGeminiKey = async (): Promise<GeminiMutationResponse> => {
    const response = await api.delete<GeminiMutationResponse>("/api/gemini/key")
    return response.data
}
