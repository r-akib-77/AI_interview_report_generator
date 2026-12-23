import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
    withCredentials: true,
})

export function getApiErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as { message?: string } | undefined

        if (data?.message) {
            return data.message
        }

        if (error.code === "ERR_NETWORK") {
            return "Cannot reach the backend. Make sure it is running and VITE_API_URL is correct."
        }
    }

    if (error instanceof Error && error.message) {
        return error.message
    }

    return "Something went wrong. Please try again."
}
