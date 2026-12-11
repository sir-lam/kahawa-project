export function Loader({label = 'Loading...'}) {
    return (
        <div className="status" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true"></span>
            {label}
        </div>
    )
}

export function ErrorMessage({error, onRetry}) {
    return (
        <div className="status status--error" role="alert">
            <p>Couldn’t reach the product API. Please try again.</p>
            {error?.message && <p className="muted">{error.message}</p>}
            {onRetry && (
                <button className="btn btn--ghost" onClick={onRetry}>
                    Try Again
                </button>
            )}
        </div>
    )
}