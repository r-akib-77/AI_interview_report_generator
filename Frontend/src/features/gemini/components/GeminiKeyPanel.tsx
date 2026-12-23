import { useState, type FormEvent } from "react"
import "../style/gemini.scss"
import { useGemini } from "../hooks/useGemini"

const GeminiKeyPanel = () => {
    const { status, loading, pending, feedback, saveKey, validateKey, removeKey } = useGemini()
    const [ apiKey, setApiKey ] = useState("")
    const [ visible, setVisible ] = useState(false)

    const handleSave = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (!apiKey.trim()) return

        const success = await saveKey(apiKey.trim())

        if (success) {
            setApiKey("")
            setVisible(false)
        }
    }

    const stateLabel = loading
        ? "Checking..."
        : status?.configured
            ? `Configured ${status.maskedKey ?? ""}`
            : "Not configured"

    return (
        <section className='gemini-panel paper' aria-labelledby='gemini-title'>
            <div className='gemini-panel__header'>
                <div>
                    <span className='kicker'>Model access</span>
                    <h2 id='gemini-title'>Gemini API key</h2>
                </div>
                <span className={`gemini-panel__state${status?.configured ? " gemini-panel__state--on" : ""}`}>
                    <span className='gemini-panel__dot' aria-hidden='true' />
                    {stateLabel}
                </span>
            </div>

            <p className='gemini-panel__note'>
                Your key stays on this machine. It is sent to the local backend, stored in a gitignored file,
                and used only for Gemini requests. It is never returned by the API or bundled into the frontend.
            </p>

            <form className='gemini-panel__form' onSubmit={handleSave}>
                <div className='input-group'>
                    <label htmlFor='gemini-key'>API key</label>
                    <div className='gemini-panel__input'>
                        <input
                            id='gemini-key'
                            name='gemini-key'
                            type={visible ? "text" : "password"}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder={status?.configured ? "Enter a new key to replace the saved one" : "Paste your Gemini API key"}
                            autoComplete='off'
                            spellCheck={false}
                        />
                        <button
                            type='button'
                            className='gemini-panel__toggle'
                            onClick={() => setVisible((value) => !value)}
                            aria-pressed={visible}
                        >
                            {visible ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                <div className='gemini-panel__actions'>
                    <button className='button primary-button' type='submit' disabled={pending || !apiKey.trim()}>
                        {pending ? "Working..." : "Save & validate"}
                    </button>
                    {status?.configured && (
                        <button className='button ghost-button' type='button' onClick={() => void validateKey()} disabled={pending}>
                            Validate saved key
                        </button>
                    )}
                    {status?.configured && (
                        <button className='button ghost-button' type='button' onClick={() => void removeKey()} disabled={pending}>
                            Remove
                        </button>
                    )}
                </div>
            </form>

            <div className='gemini-panel__status' role='status'>
                {status?.lastValidatedAt
                    ? <>Last checked {new Date(status.lastValidatedAt).toLocaleString()} · {status.lastStatus === "valid" ? "valid" : "invalid"}</>
                    : "No validation yet."}
                {status?.source === "environment" && <> Using the GEMINI_API_KEY from the backend environment.</>}
            </div>

            {feedback && (
                <p className={`form-message form-message--${feedback.type}`} role='status'>
                    {feedback.message}
                </p>
            )}
        </section>
    )
}

export default GeminiKeyPanel
