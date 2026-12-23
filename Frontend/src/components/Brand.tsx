import { Link } from "react-router"

interface BrandProps {
    to?: string
    compact?: boolean
}

const Brand = ({ to = "/", compact = false }: BrandProps) => (
    <Link to={to} className={`brand${compact ? " brand--compact" : ""}`} aria-label="InterviewAI home">
        <span className="brand__mark" aria-hidden="true">IA</span>
        <span className="brand__name">Interview<em>AI</em></span>
    </Link>
)

export default Brand
