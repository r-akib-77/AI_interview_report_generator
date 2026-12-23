import { useRef, useState } from "react"
import { useNavigate } from "react-router"
import "../style/home.scss"
import { useInterview } from "../hooks/useInterview"
import { useAuth } from "../../auth/hooks/useAuth"
import Brand from "../../../components/Brand"
import GeminiKeyPanel from "../../gemini/components/GeminiKeyPanel"
import { formatReportDate, scoreClass } from "../../../utils/format"

const Home = () => {
    const { loading, error, generateReport, reports } = useInterview()
    const { user, handleLogout } = useAuth()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeName, setResumeName ] = useState("")
    const resumeInputRef = useRef<HTMLInputElement>(null)
    const navigate = useNavigate()

    const canGenerate = jobDescription.trim().length > 0 && (resumeName.length > 0 || selfDescription.trim().length > 0)

    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current?.files?.[ 0 ]
        const data = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (data) navigate(`/interview/${data._id}`)
    }

    const handleSignOut = async () => {
        await handleLogout()
        navigate("/login")
    }

    const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })

    return (
        <div className='home-page'>
            <header className='topbar'>
                <Brand />
                <span className='topbar__date'>{today}</span>
                <div className='topbar__actions'>
                    <span className='user-chip'>
                        <span className='user-chip__avatar' aria-hidden='true'>
                            {user?.username?.charAt(0).toUpperCase() ?? "U"}
                        </span>
                        <span className='user-chip__meta'>
                            <strong>{user?.username}</strong>
                            <small>{user?.email}</small>
                        </span>
                    </span>
                    <button className='button ghost-button' onClick={handleSignOut} disabled={loading}>
                        Sign out
                    </button>
                </div>
            </header>

            <section className='hero'>
                <div className='hero__lead'>
                    <span className='kicker'>AI-powered interview prep</span>
                    <h1>Walk in like you already <em>work there.</em></h1>
                </div>
                <div className='hero__deck'>
                    <p>Paste a role, drop a resume, and get a tailored question bank, a skill-gap read and a day-by-day prep plan in seconds.</p>
                    <span className='hero__note'>No. 01 &mdash; Preparation desk</span>
                </div>
            </section>

            <GeminiKeyPanel />

            <div className='interview-card paper'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__num'>01</span>
                            <h2>Target job description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className='panel__textarea'
                            aria-label='Target job description'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__num'>02</span>
                            <h2>Your profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label' htmlFor='resume'>
                                Upload resume
                                <span className='badge badge--best'>Best results</span>
                            </label>
                            <label className='dropzone' htmlFor='resume'>
                                <span className='dropzone__icon' aria-hidden='true'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><polyline points="9 15 12 12 15 15" /></svg>
                                </span>
                                <p className='dropzone__title'>{resumeName || "Click to upload or drag & drop"}</p>
                                <p className='dropzone__subtitle'>PDF only, up to 3 MB</p>
                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type='file'
                                    id='resume'
                                    name='resume'
                                    accept='.pdf,application/pdf'
                                    onChange={(e) => setResumeName(e.target.files?.[ 0 ]?.name ?? "")}
                                />
                            </label>
                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>or</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick self-description</label>
                            <textarea
                                id='selfDescription'
                                name='selfDescription'
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon' aria-hidden='true'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                            </span>
                            <p>Add a <strong>resume</strong> or a <strong>self-description</strong>, plus the job description, to unlock your plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI strategy generation &middot; approx 30s</span>
                    <button
                        onClick={handleGenerateReport}
                        className='generate-btn'
                        disabled={!canGenerate || loading}
                    >
                        {loading ? "Generating your plan..." : "Generate my interview strategy"}
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                    </button>
                </div>
            </div>

            {error && <p className='form-message form-message--error' role='alert'>{error}</p>}

            {/* Recent Reports List */}
            <section className='recent-reports'>
                <div className='recent-reports__header'>
                    <h2>Recent plans</h2>
                    <span>{reports.length} saved</span>
                </div>
                {reports.length === 0 ? (
                    <div className='empty-state paper'>
                        <span className='empty-state__icon' aria-hidden='true'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                        </span>
                        <p>No interview plans yet. Generate your first one above.</p>
                    </div>
                ) : (
                    <ul className='reports-list'>
                        {reports.map((report, index) => (
                            <li key={report._id}>
                                <button type='button' className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                    <span className='report-item__index'>{String(index + 1).padStart(2, "0")}</span>
                                    <span className='report-item__body'>
                                        <h3>{report.title || "Untitled position"}</h3>
                                        <span className='report-meta'>Generated {formatReportDate(report.createdAt)}</span>
                                    </span>
                                    <span className={`match-score ${scoreClass(report.matchScore)}`}>{report.matchScore}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* Page Footer */}
            <footer className='page-footer'>
                <span className='page-footer__mark'>InterviewAI &mdash; Est. 2026</span>
                <div className='page-footer__links'>
                    <a href='#'>Privacy policy</a>
                    <a href='#'>Terms of service</a>
                    <a href='#'>Help center</a>
                </div>
            </footer>
        </div>
    )
}

export default Home
