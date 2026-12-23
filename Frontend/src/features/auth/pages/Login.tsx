import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"
import Brand from "../../../components/Brand"

const Login = () => {
    const { loading, error, handleLogin } = useAuth()
    const navigate = useNavigate()
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const success = await handleLogin({ email, password })

        if (success) {
            navigate("/")
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-shell">
                <aside className="auth-brand">
                    <Brand />
                    <div className="auth-brand__copy">
                        <span className="kicker">The interview dispatch</span>
                        <h1>Get the offer. <em>Keep the receipts.</em></h1>
                        <p>Turn a resume and a job description into a tailored question bank, a skill-gap read and a day-by-day prep plan.</p>
                    </div>
                    <ul className="auth-brand__points">
                        <li>Technical &amp; behavioral questions with model answers</li>
                        <li>Match score and severity-ranked skill gaps</li>
                        <li>Downloadable, ATS-friendly tailored resume</li>
                    </ul>
                    <p className="auth-brand__folio">Est. 2026 · Issue Nº 01</p>
                </aside>

                <section className="auth-card" aria-labelledby="login-title">
                    <header className="auth-card__header">
                        <span className="kicker">Subscribers</span>
                        <h2 id="login-title">Welcome back</h2>
                        <p>Sign in with the credentials provided by the project owner.</p>
                    </header>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="text"
                                autoComplete="username"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && <p className="form-message form-message--error" role="alert">{error}</p>}

                        <button className="button primary-button" type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <p className="auth-switch">New here? <Link to={"/register"}>Create an account</Link></p>
                    <p className="auth-card__note">Filed under: careers, interviews. No spam, ever.</p>
                </section>
            </div>
        </main>
    )
}

export default Login
