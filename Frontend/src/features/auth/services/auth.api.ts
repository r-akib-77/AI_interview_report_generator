import axios from "axios"
import type { AuthResponse } from "../../../types"

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true,
})

export interface LoginPayload {
    email: string
    password: string
}

export interface RegisterPayload {
    username: string
    email: string
    password: string
}

export async function register({ username, email, password }: RegisterPayload): Promise<AuthResponse | undefined> {
    try {
        const response = await api.post<AuthResponse>("/api/auth/register", { username, email, password })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function login({ email, password }: LoginPayload): Promise<AuthResponse | undefined> {
    try {
        const response = await api.post<AuthResponse>("/api/auth/login", { email, password })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function logout(): Promise<{ message: string } | undefined> {
    try {
        const response = await api.get<{ message: string }>("/api/auth/logout")
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function getMe(): Promise<AuthResponse | undefined> {
    try {
        const response = await api.get<AuthResponse>("/api/auth/get-me")
        return response.data
    } catch (err) {
        console.log(err)
    }
}
