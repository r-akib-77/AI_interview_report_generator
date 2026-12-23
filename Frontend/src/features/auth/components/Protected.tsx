import type { ReactNode } from "react"
import { Navigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import Loader from "../../../components/Loader"

const Protected = ({ children }: { children: ReactNode }) => {
    const { loading, user } = useAuth()

    if (loading) {
        return <Loader label="Checking your session" />
    }

    if (!user) {
        return <Navigate to={"/login"} replace />
    }

    return children
}

export default Protected
