import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, footerLink, footerRow, inputField, inputWrapper, submitButton } from "./AuthShared";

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

            <AuthMessage error={error} notice={sent ? `Reset link sent to ${email}. It works for 15 minutes.` : ""} />

            {!sent && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                    <label className={inputWrapper}>
                        <span className="sr-only">Email</span>
                        <AuthIcon name="mail" size={20} />
                        <input className={inputField} type="email" name="email" placeholder="Email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                    </label>

                    <button type="submit" disabled={loading} className={submitButton}>
                        {loading ? "Sending..." : "Send reset link"}
                    </button>
                </div>
            )}

            <p className={`${footerRow} mt-5 sm:mt-6`}>
                Remembered it?
                <button type="button" onClick={onBack} className={footerLink}>Back to log in</button>
            </p>
        </AuthLayout>
    )
}