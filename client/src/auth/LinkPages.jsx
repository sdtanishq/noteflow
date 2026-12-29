import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import api, { errorText } from "../api"
import useMessage from "../components/useMessage"
import AuthLayout from "./AuthLayout"
import { AuthHeading, AuthMessage, Field, FieldList, PasswordToggle, SubmitButton } from "./AuthFields"
import PasswordHelper from "./PasswordHelper"
import { isStrong } from "./passwordRules"

const useLinkForm = () => {
    const navigate = useNavigate()
    const [error, setError] = useMessage()
    const [loading, setLoading] = useState(false)

    const save = async (url, body, notice) => {
        setError("")
        setLoading(true)

        try {
            await api.post(url, body)
            navigate("/login", { replace: true, state: { notice } })
        } catch (err) {
            setError(errorText(err))
        } finally {
            setLoading(false)
        }
    }

    return { error, setError, loading, save }
}

export const ResetPassword = () => {
    const { token } = useParams()
    const { error, setError, loading, save } = useLinkForm()
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [shown, setShown] = useState(false)
    const type = shown ? "text" : "password"

    const fillBoth = strong => {
        setPassword(strong)
        setConfirm(strong)
        setShown(true)
        setError("")
    }

    const submit = event => {
        event.preventDefault()
        if (loading) return
        if (password !== confirm) return setError("Passwords don't match")

        save("/api/auth/reset-password", { token, password }, "Password updated. Log in with your new password.")
    }

    return (
        <AuthLayout title="Choose a new password" description="Pick something you'll remember. You'll log in with it right after." onSubmit={submit} onInput={() => setError("")}>
            <AuthHeading title="New password" subtitle="Choose a strong password." />
            <AuthMessage error={error} />

            <FieldList>
                <Field icon="lock" label="New password" type={type} autoComplete="new-password" minLength={8} value={password} onChange={event => setPassword(event.target.value)}>
                    <PasswordToggle shown={shown} onToggle={() => setShown(!shown)} />
                </Field>
                <Field icon="lock" label="Confirm password" type={type} autoComplete="new-password" minLength={8} value={confirm} onChange={event => setConfirm(event.target.value)} />

                <PasswordHelper password={password} onGenerate={fillBoth} />

                <SubmitButton disabled={loading || !isStrong(password)}>{loading ? "Saving..." : "Save new password"}</SubmitButton>
            </FieldList>
        </AuthLayout>
    )
}

export const ChangeEmail = () => {
    const { token } = useParams()
    const { error, setError, loading, save } = useLinkForm()
    const [email, setEmail] = useState("")
    const [confirm, setConfirm] = useState("")

    const submit = event => {
        event.preventDefault()
        if (loading) return
        if (email.trim().toLowerCase() !== confirm.trim().toLowerCase()) return setError("Emails don't match")

        save("/api/auth/change-email", { token, email }, "Email updated. Log in with your new email.")
    }

    return (
        <AuthLayout title="Choose a new email" description="Type it twice to be sure. You'll log in with it right after." onSubmit={submit} onInput={() => setError("")}>
            <AuthHeading title="New email" subtitle="Login codes will be sent to this address." />
            <AuthMessage error={error} />

            <FieldList>
                <Field icon="mail" label="New email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} />
                <Field icon="mail" label="Confirm new email" type="email" autoComplete="email" value={confirm} onChange={event => setConfirm(event.target.value)} />

                <SubmitButton disabled={loading}>{loading ? "Saving..." : "Save new email"}</SubmitButton>
            </FieldList>
        </AuthLayout>
    )
}