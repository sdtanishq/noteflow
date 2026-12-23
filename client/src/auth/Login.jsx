import { useState } from "react";
import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, footerLink, footerRow, inputField, inputWrapper, submitButton } from "./AuthShared";

export default function Login({ email, setEmail, password, setPassword, onSubmit, onSwitch, onForgot, notice, error }) {

    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout
            heroTitle="Welcome to noteflow"
            heroDescription="Capture your ideas, organize your thoughts, and make them better."
            cardBrandGap="mb-4 sm:mb-6"
            onSubmit={onSubmit}
        >
            <div>
                <h2 className={authTitle}>Log in to your account</h2>
                <p className={authSubtitle}>Enter your email and password to continue.</p>
            </div>

            <AuthMessage error={error} notice={notice} />

            <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                <label className={inputWrapper}>
                    <span className="sr-only">Email</span>
                    <AuthIcon name="mail" size={20} />
                    <input className={inputField} type="email" name="email" placeholder="Email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                </label>

                <label className={inputWrapper}>
                    <span className="sr-only">Password</span>
                    <AuthIcon name="lock" size={20} />
                    <input className={inputField} type={showPassword ? "text" : "password"} name="password" placeholder="Password" autoComplete="current-password" minLength={6} value={password} onChange={event => setPassword(event.target.value)} required />
                    <button
                        type="button"
                        onClick={() => setShowPassword(prev => !prev)}
                        className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg border-0 bg-transparent p-0 text-muted hover:bg-soft hover:text-brand"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        <AuthIcon name={showPassword ? "eye-off" : "eye"} size={20} />
                    </button>
                </label>

                <div className="text-right">
                    <button type="button" onClick={onForgot} className="text-sm font-medium text-muted transition hover:text-brand">
                        Forgot password?
                    </button>
                </div>

                <button type="submit" className={submitButton}>
                    Log In
                </button>
            </div>

            <p className={`${footerRow} mt-5 sm:mt-6`}>
                Don't have an account?
                <button type="button" onClick={onSwitch} className={footerLink}>Sign up</button>
            </p>
        </AuthLayout>
    )
}