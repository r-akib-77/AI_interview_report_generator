import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"
import Brand from "../../../components/Brand"

const Register = () => {
    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    const { loading, error, handleRegister } = useAuth()

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const success = await handleRegister({ username, email, password })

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
                        <h1>Make the next round <em>a formality.</em></h1>
                        <p>Create an account to generate personalized interview reports and keep every preparation plan filed in one place.</p>
                    </div>
                    <ul className="auth-brand__points">
                        <li>Unlimited tailored interview plans</li>
                        <li>Saved report history and match scores</li>
                        <li>Resume rewrite for every job description</li>
                    </ul>
                    <p className="auth-brand__folio">Est. 2026 · Issue Nº 01</p>
                </aside>

                <section className="auth-card" aria-labelledby="register-title">
                    <header className="auth-card__header">
                        <span className="kicker">Subscribe</span>
                        <h2 id="register-title">Create your account</h2>
                        <p>Registration may be disabled on this installation.</p>
                    </header>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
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
                                autoComplete="new-password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && <p className="form-message form-message--error" role="alert">{error}</p>}

                        <button className="button primary-button" type="submit" disabled={loading}>
                            {loading ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <p className="auth-switch">Already have an account? <Link to={"/login"}>Sign in</Link></p>
                    <p className="auth-card__note">Filed under: careers, interviews. No spam, ever.</p>
                </section>
            </div>
        </main>
    )
}

export default Register
