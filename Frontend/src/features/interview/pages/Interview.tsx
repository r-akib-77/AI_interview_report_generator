import { useState } from "react"
import "../style/interview.scss"
import { useInterview } from "../hooks/useInterview"
import { Link, useParams } from "react-router"
import Brand from "../../../components/Brand"
import Loader from "../../../components/Loader"
import { formatReportDate, scoreClass, scoreLabel } from "../../../utils/format"
import type { PreparationDay, Question } from "../../../types"

type NavId = "technical" | "behavioral" | "roadmap"

const NAV_ITEMS: { id: NavId; label: string }[] = [
    { id: "technical", label: "Technical Questions" },
    { id: "behavioral", label: "Behavioral Questions" },
    { id: "roadmap", label: "Road Map" },
]

const QuestionCard = ({ item, index }: { item: Question; index: number }) => {
    const [ open, setOpen ] = useState(false)

    return (
        <div className={`q-card${open ? " q-card--open" : ""}`}>
            <button
                type='button'
                className='q-card__header'
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
            >
                <span className='q-card__index'>Q.{String(index + 1).padStart(2, "0")}</span>
                <span className='q-card__question'>{item.question}</span>
                <span className={`q-card__chevron${open ? " q-card__chevron--open" : ""}`} aria-hidden='true'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                </span>
            </button>
            {open && (
                <div className='q-card__body'>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--answer'>Model answer</span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    )
}

const RoadMapDay = ({ day }: { day: PreparationDay }) => (
    <div className='roadmap-day'>
        <div className='roadmap-day__header'>
            <span className='roadmap-day__badge'>Day {day.day}</span>
            <h3 className='roadmap-day__focus'>{day.focus}</h3>
        </div>
        <ul className='roadmap-day__tasks'>
            {day.tasks.map((task, i) => (
                <li key={i}>
                    <span className='roadmap-day__bullet' />
                    {task}
                </li>
            ))}
        </ul>
    </div>
)

const Interview = () => {
    const [ activeNav, setActiveNav ] = useState<NavId>("technical")
    const { report, loading, error, getResumePdf } = useInterview()
    const { interviewId } = useParams<{ interviewId: string }>()

    if (loading) {
        return <Loader label='Loading your interview plan' />
    }

    if (error || !report) {
        return (
            <main className='loading-screen'>
                <h1>Report unavailable</h1>
                <p>{error ?? "This report could not be found."}</p>
                <Link className='button primary-button' to='/'>Back to dashboard</Link>
            </main>
        )
    }

    return (
        <div className='interview-page'>
            <div className='interview-layout paper'>

                {/* ── Left Nav ── */}
                <nav className='interview-nav'>
                    <div className='interview-nav__top'>
                        <Brand compact />
                        <p className='interview-nav__label'>Contents</p>
                        {NAV_ITEMS.map((item, index) => (
                            <button
                                key={item.id}
                                className={`interview-nav__item ${activeNav === item.id ? "interview-nav__item--active" : ""}`}
                                onClick={() => setActiveNav(item.id)}
                                aria-current={activeNav === item.id ? "page" : undefined}
                            >
                                <span className='interview-nav__num'>{String(index + 1).padStart(2, "0")}</span>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => interviewId && getResumePdf(interviewId)}
                        className='button primary-button'
                        disabled={loading}
                    >
                        Download Resume
                        <svg height={"0.8rem"} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19" /><polyline points="5 12 12 19 19 12" /></svg>
                    </button>
                </nav>

                <div className='interview-divider' />

                {/* ── Center Content ── */}
                <main className='interview-content'>
                    <header className='report-masthead'>
                        <p className='kicker'>Interview dossier &middot; {formatReportDate(report.createdAt)}</p>
                        <h1>{report.title}</h1>
                        <p className='report-masthead__byline'>Prepared for your next round &middot; Match {report.matchScore}/100</p>
                    </header>

                    {activeNav === "technical" && (
                        <section>
                            <div className='content-header'>
                                <h2>Technical Questions</h2>
                                <span className='content-header__count'>{report.technicalQuestions.length} questions</span>
                            </div>
                            <div className='q-list'>
                                {report.technicalQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === "behavioral" && (
                        <section>
                            <div className='content-header'>
                                <h2>Behavioral Questions</h2>
                                <span className='content-header__count'>{report.behavioralQuestions.length} questions</span>
                            </div>
                            <div className='q-list'>
                                {report.behavioralQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === "roadmap" && (
                        <section>
                            <div className='content-header'>
                                <h2>Preparation Road Map</h2>
                                <span className='content-header__count'>{report.preparationPlan.length}-day plan</span>
                            </div>
                            <div className='roadmap-list'>
                                {report.preparationPlan.map((day) => (
                                    <RoadMapDay key={day.day} day={day} />
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                <div className='interview-divider' />

                {/* ── Right Sidebar ── */}
                <aside className='interview-sidebar'>
                    <div className='match-score'>
                        <p className='match-score__label'>Match score</p>
                        <p className='match-score__value'>{report.matchScore}<span>/100</span></p>
                        <div className={`match-score__bar ${scoreClass(report.matchScore)}`}>
                            <span style={{ width: `${report.matchScore}%` }} />
                        </div>
                        <p className='match-score__sub'>{scoreLabel(report.matchScore)}</p>
                    </div>

                    <div className='sidebar-divider' />

                    <div className='skill-gaps'>
                        <p className='skill-gaps__label'>Skill gaps</p>
                        {report.skillGaps.length === 0 ? (
                            <p className='skill-gaps__empty'>No gaps detected.</p>
                        ) : (
                            <div className='skill-gaps__list'>
                                {report.skillGaps.map((gap, i) => (
                                    <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                        {gap.skill}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    )
}

export default Interview
