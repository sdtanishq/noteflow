import { AuthIcon, AuthLayout, authSubtitle, authTitle, footerLink, footerRow, inputField, inputWrapper, submitButton } from "./AuthShared";

export default function ForgotPassword({ email, setEmail, onSubmit, onBack, error, sent, loading }) {
    return (
        <AuthLayout
            heroTitle="Forgot your password?"
            heroDescription="No problem. We'll email you a link to choose a new one."
            cardBrandGap="mb-4 sm:mb-6"
            onSubmit={onSubmit}
        >
            <div>
                <h2 className={authTitle}>Reset your password</h2>
                <p className={authSubtitle}>Enter your email and we'll send you a reset link.</p>
            </div>

            {sent ? (
                <p role="status" className="mt-4 rounded-[10px] border border-soft-line bg-soft p-3 text-sm text-ink sm:mt-5">
                    Reset link sent to <strong>{email}</strong>. It works for 15 minutes.
                </p>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                    <label className={inputWrapper}>
                        <span className="sr-only">Email</span>
                        <AuthIcon name="mail" size={20} />
                        <input className={inputField} type="email" name="email" placeholder="Email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                    </label>

                    <button type="submit" disabled={loading} className={`${submitButton} mt-1`}>
                        {loading ? "Sending..." : "Send reset link"}
                    </button>
                </div>
            )}

            {error && <p role="alert" className="mt-3 text-center text-sm text-red-700 dark:text-red-400">{error}</p>}

            <p className={`${footerRow} mt-4 sm:mt-5`}>
                Remembered it?
                <button type="button" onClick={onBack} className={footerLink}>Back to log in</button>
            </p>
        </AuthLayout>
    )
}