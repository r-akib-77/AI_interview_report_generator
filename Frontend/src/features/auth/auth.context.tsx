import { createContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import type { User } from "../../types"

export interface AuthContextValue {
    user: User | null
    setUser: Dispatch<SetStateAction<User | null>>
    loading: boolean
    setLoading: Dispatch<SetStateAction<boolean>>
}

// eslint-disable-next-line react-refresh/only-export-components -- context and provider intentionally co-located
export const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [ user, setUser ] = useState<User | null>(null)
    const [ loading, setLoading ] = useState(true)

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    )
}
