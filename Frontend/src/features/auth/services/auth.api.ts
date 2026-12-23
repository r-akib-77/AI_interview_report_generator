import { api } from "../../../lib/api"
import type { AuthResponse } from "../../../types"

export interface LoginPayload {
    email: string
    password: string
}

export interface RegisterPayload {
    username: string
    email: string
    password: string
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/register", payload)
    return response.data
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/login", payload)
    return response.data
}

export async function logout(): Promise<{ message: string }> {
    const response = await api.get<{ message: string }>("/api/auth/logout")
    return response.data
}

export async function getMe(): Promise<AuthResponse> {
    const response = await api.get<AuthResponse>("/api/auth/get-me")
    return response.data
}
