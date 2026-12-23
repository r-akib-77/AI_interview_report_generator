const Loader = ({ label = "Loading" }: { label?: string }) => (
    <main className="loading-screen" role="status" aria-live="polite">
        <div className="loader" aria-hidden="true">
            <span className="loader__ring" />
            <span className="loader__ring" />
            <span className="loader__core" />
        </div>
        <p>{label}</p>
    </main>
)

export default Loader
