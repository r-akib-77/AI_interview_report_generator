import { useCallback, useEffect, useState } from "react"
import { getApiErrorMessage } from "../../../lib/api"
import {
    deleteGeminiKey,
    getGeminiStatus,
    saveGeminiKey,
    validateSavedGeminiKey,
    type GeminiStatus,
} from "../services/gemini.api"

export interface GeminiFeedback {
    type: "success" | "error"
    message: string
}

export const useGemini = () => {
    const [ status, setStatus ] = useState<GeminiStatus | null>(null)
    const [ loading, setLoading ] = useState(true)
    const [ pending, setPending ] = useState(false)
    const [ feedback, setFeedback ] = useState<GeminiFeedback | null>(null)

    const refresh = useCallback(async () => {
        try {
            setStatus(await getGeminiStatus())
        } catch (error) {
            setFeedback({ type: "error", message: getApiErrorMessage(error) })
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void refresh()
    }, [ refresh ])

    const run = async (action: () => Promise<{ message: string; status: GeminiStatus }>): Promise<boolean> => {
        setPending(true)
        setFeedback(null)

        try {
            const result = await action()
            setStatus(result.status)
            setFeedback({ type: "success", message: result.message })
            return true
        } catch (error) {
            setFeedback({ type: "error", message: getApiErrorMessage(error) })
            return false
        } finally {
            setPending(false)
        }
    }

    return {
        status,
        loading,
        pending,
        feedback,
        saveKey: (apiKey: string) => run(() => saveGeminiKey(apiKey)),
        validateKey: () => run(validateSavedGeminiKey),
        removeKey: () => run(deleteGeminiKey),
    }
}
