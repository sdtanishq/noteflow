import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, inputField, inputWrapper, submitButton } from "./AuthShared";

export default function ChangeEmail() {

    const { token } = useParams();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async event => {
        event.preventDefault();
        if (loading) return;
        if (email.trim().toLowerCase() !== confirm.trim().toLowerCase()) return setError("Emails don't match");

        setError("");
        setLoading(true);

        try {
            await api.post("/api/auth/change-email", { token, email });
            navigate("/login", { replace: true, state: { notice: "Email updated. Log in with your new email." } });
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div onInput={() => setError("")}>
            <AuthLayout
                heroTitle="Choose a new email"
                heroDescription="Type it twice to be sure. You'll log in with it right after."
                cardBrandGap="mb-4 sm:mb-6"
                onSubmit={handleSubmit}
            >
                <div>
                    <h2 className={authTitle}>New email</h2>
                    <p className={authSubtitle}>Login codes will be sent to this address.</p>
                </div>

                <AuthMessage error={error} />

                <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                    <label className={inputWrapper}>
                        <span className="sr-only">New email</span>
                        <AuthIcon name="mail" size={20} />
                        <input className={inputField} type="email" placeholder="New email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                    </label>

                    <label className={inputWrapper}>
                        <span className="sr-only">Confirm new email</span>
                        <AuthIcon name="mail" size={20} />
                        <input className={inputField} type="email" placeholder="Confirm new email" autoComplete="email" value={confirm} onChange={event => setConfirm(event.target.value)} required />
                    </label>

                    <button type="submit" disabled={loading} className={submitButton}>
                        {loading ? "Saving..." : "Save new email"}
                    </button>
                </div>
            </AuthLayout>
        </div>
    )
}