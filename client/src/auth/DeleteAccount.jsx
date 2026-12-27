import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import api, { errorText } from "../api"
import AuthLayout from "./AuthLayout"
import { AuthHeading, AuthMessage, Field, FieldList, SubmitButton } from "./AuthFields"

const DeleteAccount = () => {
    const { token } = useParams()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [typed, setTyped] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const matches = email !== "" && typed.trim().toLowerCase() === email

    useEffect(() => {
        api.get(`/api/auth/delete-account/${token}`)
            .then(res => setEmail(res.data.email))
            .catch(err => setError(errorText(err)))
    }, [token])

    const submit = async event => {
        event.preventDefault()
        if (!matches || loading) return
        setError("")
        setLoading(true)

        try {
            await api.post("/api/auth/delete-account", { token, email: typed })
            navigate("/login", { replace: true, state: { notice: "Account deleted" } })
        } catch (err) {
            setError(errorText(err))
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Delete your account" description="This permanently removes your notes, images and shared links." onSubmit={submit}>
            <AuthHeading title="Are you sure?" subtitle="This can't be undone.">
                {email && <p className="mt-3 text-sm text-muted">To confirm, type <strong className="break-all text-ink">{email}</strong></p>}
            </AuthHeading>
            <AuthMessage error={error} />

            {email && (
                <FieldList>
                    <Field icon="mail" label="Type your email" type="email" autoComplete="off" value={typed} onChange={event => setTyped(event.target.value)} />
                    <SubmitButton disabled={!matches || loading}>{loading ? "Deleting..." : "Delete my account"}</SubmitButton>
                </FieldList>
            )}
        </AuthLayout>
    )
}

export default DeleteAccount