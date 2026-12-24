import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, inputField, inputWrapper, submitButton } from "./AuthShared";

export default function ResetPassword() {

    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async event => {
        event.preventDefault();
        if (loading) return;
        if (password !== confirm) return setError("Passwords don't match");

        setError("");
        setLoading(true);

        try {
            await api.post("/api/auth/reset-password", { token, password });
            navigate("/login", { replace: true, state: { notice: "Password updated. Log in with your new password." } });
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div onInput={() => setError("")}>
            <AuthLayout
                heroTitle="Choose a new password"
                heroDescription="Pick something you'll remember. You'll log in with it right after."
                cardBrandGap="mb-4 sm:mb-6"
                onSubmit={handleSubmit}
            >
                <div>
                    <h2 className={authTitle}>New password</h2>
                    <p className={authSubtitle}>Use 8 to 64 characters, with uppercase, lowercase, a number and a special character.</p>
                </div>

                <AuthMessage error={error} />

                <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                    <label className={inputWrapper}>
                        <span className="sr-only">New password</span>
                        <AuthIcon name="lock" size={20} />
                        <input className={inputField} type={showPassword ? "text" : "password"} placeholder="New password" autoComplete="new-password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required />
                        <button
                            type="button"
                            onClick={() => setShowPassword(prev => !prev)}
                            className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg border-0 bg-transparent p-0 text-muted hover:bg-soft hover:text-brand"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            <AuthIcon name={showPassword ? "eye-off" : "eye"} size={20} />
                        </button>
                    </label>

                    <label className={inputWrapper}>
                        <span className="sr-only">Confirm password</span>
                        <AuthIcon name="lock" size={20} />
                        <input className={inputField} type={showPassword ? "text" : "password"} placeholder="Confirm password" autoComplete="new-password" minLength={8} value={confirm} onChange={event => setConfirm(event.target.value)} required />
                    </label>

                    <button type="submit" disabled={loading} className={submitButton}>
                        {loading ? "Saving..." : "Save new password"}
                    </button>
                </div>
            </AuthLayout>
        </div>

    )
}