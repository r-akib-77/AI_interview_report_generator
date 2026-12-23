import { createContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import type { User } from "../../types"
import { getMe } from "./services/auth.api"

export interface AuthContextValue {
    user: User | null
    setUser: Dispatch<SetStateAction<User | null>>
    loading: boolean
    setLoading: Dispatch<SetStateAction<boolean>>
    error: string | null
    setError: Dispatch<SetStateAction<string | null>>
}

// eslint-disable-next-line react-refresh/only-export-components -- context and provider intentionally co-located
export const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [ user, setUser ] = useState<User | null>(null)
    const [ loading, setLoading ] = useState(true)
    const [ error, setError ] = useState<string | null>(null)

    // Restore the session once per app load (not in every component that uses useAuth).
    useEffect(() => {
        let active = true

        getMe()
            .then((data) => {
                if (active) setUser(data.user)
            })
            .catch(() => {
                // 401 simply means "not signed in".
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading, error, setError }}>
            {children}
        </AuthContext.Provider>
    )
}
