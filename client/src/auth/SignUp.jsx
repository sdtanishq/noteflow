import { useState } from "react";
import { AuthIcon, AuthLayout, authSubtitle, authTitle, footerLink, footerRow, inputField, inputWrapper, submitButton } from "./AuthShared";

export default function SignUp({ name, setName, email, setEmail, password, setPassword, onSubmit, onSwitch, error }) {

    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout
            heroTitle="Create your account"
            heroDescription="Capture your ideas, organize your thoughts, and make them better."
            cardBrandGap="mb-4 sm:mb-6"
            onSubmit={onSubmit}
        >
            <div>
                <h2 className={authTitle}>Create your account</h2>
                <p className={authSubtitle}>Fill in your details to get started.</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                <label className={inputWrapper}>
                    <span className="sr-only">Full name</span>
                    <AuthIcon name="user" size={20} />
                    <input className={inputField} type="text" name="name" placeholder="Full name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} required />
                </label>

                <label className={inputWrapper}>
                    <span className="sr-only">Email</span>
                    <AuthIcon name="mail" size={20} />
                    <input className={inputField} type="email" name="email" placeholder="Email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                </label>

                <label className={inputWrapper}>
                    <span className="sr-only">Password</span>
                    <AuthIcon name="lock" size={20} />
                    <input className={inputField} type={showPassword ? "text" : "password"} name="password" placeholder="Password" autoComplete="new-password" minLength={6} value={password} onChange={event => setPassword(event.target.value)} required />
                    <button
                        type="button"
                        onClick={() => setShowPassword(prev => !prev)}
                        className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg border-0 bg-transparent p-0 text-[#6f7d9c] hover:bg-[#fbf1f1] hover:text-[#7e0707]"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        <AuthIcon name={showPassword ? "eye-off" : "eye"} size={20} />
                    </button>
                </label>

                <button type="submit" className={`${submitButton} mt-1`}>
                    Create Account
                </button>
            </div>

            {error && <p role="alert" className="mt-3 text-center text-sm text-red-700">{error}</p>}

            <p className={`${footerRow} mt-4 sm:mt-5`}>
                Already have an account?
                <button type="button" onClick={onSwitch} className={footerLink}>Log in</button>
            </p>
        </AuthLayout>
    )
}