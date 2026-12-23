import { useContext, useEffect } from "react"
import { AuthContext } from "../auth.context"
import { getMe, login, logout, register } from "../services/auth.api"
import type { LoginPayload, RegisterPayload } from "../services/auth.api"

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    const { user, setUser, loading, setLoading } = context

    const handleLogin = async ({ email, password }: LoginPayload) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            if (data) setUser(data.user)
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }: RegisterPayload) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            if (data) setUser(data.user)
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const data = await getMe()
                if (data) setUser(data.user)
            } finally {
                setLoading(false)
            }
        }

        getAndSetUser()
    }, [ setLoading, setUser ])

    return { user, loading, handleRegister, handleLogin, handleLogout }
}
