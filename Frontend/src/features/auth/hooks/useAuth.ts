import { useContext } from "react"
import { AuthContext } from "../auth.context"
import { getApiErrorMessage } from "../../../lib/api"
import { login, logout, register } from "../services/auth.api"
import type { LoginPayload, RegisterPayload } from "../services/auth.api"

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    const { user, setUser, loading, setLoading, error, setError } = context

    const handleLogin = async ({ email, password }: LoginPayload): Promise<boolean> => {
        setLoading(true)
        setError(null)

        try {
            const data = await login({ email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getApiErrorMessage(err))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }: RegisterPayload): Promise<boolean> => {
        setLoading(true)
        setError(null)

        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getApiErrorMessage(err))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async (): Promise<void> => {
        setLoading(true)

        try {
            await logout()
        } finally {
            setUser(null)
            setLoading(false)
        }
    }

    return { user, loading, error, handleRegister, handleLogin, handleLogout }
}
