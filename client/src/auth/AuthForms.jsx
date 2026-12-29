import { useState } from "react"
import AuthLayout from "./AuthLayout"
import { AuthHeading, AuthMessage, Field, FieldList, Footer, FooterLink, PasswordToggle, SubmitButton } from "./AuthFields"
import PasswordHelper from "./PasswordHelper"
import { isStrong } from "./passwordRules"

const tagline = "Capture your ideas, organize your thoughts, and make them better."

const bind = (values, setField, name) => ({
    name,
    value: values[name],
    onChange: event => setField(name, event.target.value)
})

export const LoginForm = ({ values, setField, onSubmit, onSwitch, onForgot, notice, error }) => {
    const [shown, setShown] = useState(false)

    return (
        <AuthLayout title="Welcome to noteflow" description={tagline} onSubmit={onSubmit}>
            <AuthHeading title="Log in to your account" subtitle="Enter your email and password to continue." />
            <AuthMessage error={error} notice={notice} />

            <FieldList>
                <Field icon="mail" label="Email" type="email" autoComplete="email" {...bind(values, setField, "email")} />
                <Field icon="lock" label="Password" type={shown ? "text" : "password"} autoComplete="current-password" minLength={6} {...bind(values, setField, "password")}>
                    <PasswordToggle shown={shown} onToggle={() => setShown(!shown)} />
                </Field>

                <div className="text-right">
                    <button type="button" onClick={onForgot} className="text-sm font-medium text-muted transition hover:text-brand">Forgot password?</button>
                </div>

                <SubmitButton>Log In</SubmitButton>
            </FieldList>

            <Footer className="mt-5 sm:mt-6">
                Don't have an account?
                <FooterLink onClick={onSwitch}>Sign up</FooterLink>
            </Footer>
        </AuthLayout>
    )
}

export const SignUpForm = ({ values, setField, onSubmit, onSwitch, error }) => {
    const [shown, setShown] = useState(false)

    const useStrongPassword = password => {
        setField("password", password)
        // Shown so the user can see and save it
        setShown(true)
    }

    return (
        <AuthLayout title="Create your account" description={tagline} onSubmit={onSubmit}>
            <AuthHeading title="Create your account" subtitle="Fill in your details to get started." />
            <AuthMessage error={error} />

            <FieldList>
                <Field icon="user" label="Full name" type="text" autoComplete="name" minLength={3} maxLength={20} {...bind(values, setField, "name")} />
                <Field icon="mail" label="Email" type="email" autoComplete="email" {...bind(values, setField, "email")} />
                <Field icon="lock" label="Password" type={shown ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={64} {...bind(values, setField, "password")}>
                    <PasswordToggle shown={shown} onToggle={() => setShown(!shown)} />
                </Field>

                <PasswordHelper password={values.password} onGenerate={useStrongPassword} />

                <SubmitButton disabled={!isStrong(values.password)}>Create Account</SubmitButton>
            </FieldList>

            <Footer className="mt-5 sm:mt-6">
                Already have an account?
                <FooterLink onClick={onSwitch}>Log in</FooterLink>
            </Footer>
        </AuthLayout>
    )
}

export const ForgotForm = ({ values, setField, onSubmit, onBack, error, sent, loading }) => (
    <AuthLayout title="Forgot your password?" description="No problem. We'll email you a link to choose a new one." onSubmit={onSubmit}>
        <AuthHeading title="Reset your password" subtitle="Enter your email and we'll send you a reset link." />
        <AuthMessage error={error} notice={sent ? `Reset link sent to ${values.email}. It works for 15 minutes.` : ""} />

        {!sent && (
            <FieldList>
                <Field icon="mail" label="Email" type="email" autoComplete="email" {...bind(values, setField, "email")} />
                <SubmitButton disabled={loading}>{loading ? "Sending..." : "Send reset link"}</SubmitButton>
            </FieldList>
        )}

        <Footer className="mt-5 sm:mt-6">
            Remembered it?
            <FooterLink onClick={onBack}>Back to log in</FooterLink>
        </Footer>
    </AuthLayout>
)