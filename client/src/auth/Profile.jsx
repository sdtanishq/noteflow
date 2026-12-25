import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import compressAvatar from "../utils/compressAvatar";
import Icon from "../components/Icon";
import Message from "../components/Message";
import Otp from "./Otp";
import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, footerLink, footerRow, inputField, inputWrapper, submitButton } from "./AuthShared";

// A full reload, so the header and notes load again with the new details
const goHome = () => window.location.assign("/");

export default function Profile() {

    const { token } = useParams();
    const fileRef = useRef(null);
    const [user, setUser] = useState(null);
    const [problem, setProblem] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [removeImage, setRemoveImage] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [sentTo, setSentTo] = useState("");

    // The link is checked first, and the form is filled with the current details
    useEffect(() => {
        api.get(`/api/auth/profile/${token}`)
            .then(res => {
                setUser(res.data.user);
                setName(res.data.user.name);
                setEmail(res.data.user.email);
            })
            .catch(err => setProblem(err.response?.status === 401 ? "login" : "link"));
    }, [token]);

    const showError = err => setError(err.response?.data?.message || "Something went wrong");

    const pickPhoto = async file => {
        if (!file) return;
        setError("");

        try {
            const small = await compressAvatar(file);
            setNewImage(small);
            setPreview(URL.createObjectURL(small));
        } catch {
            setError("Could not read this image");
        }
    }

    // X button: undo a new photo first, otherwise remove the current one
    const clearPhoto = () => {
        if (newImage) {
            setNewImage(null);
            setPreview("");
        } else {
            setRemoveImage(true);
        }
    }

    const handleSubmit = async event => {
        event.preventDefault();
        if (saving) return;
        if (password !== confirm) return setError("Passwords don't match");

        const data = new FormData();
        data.append("name", name);
        data.append("email", email);
        data.append("password", password);
        if (newImage) data.append("image", newImage);
        if (removeImage) data.append("removeImage", "true");

        setError("");
        setSaving(true);

        try {
            const res = await api.put(`/api/auth/profile/${token}`, data);

            // A new email or password needs a code, which is entered on the next screen
            if (res.data.needsCode) setSentTo(res.data.sentTo);
            else goHome();
        } catch (err) {
            showError(err);
        } finally {
            setSaving(false);
        }
    }

    const verifyCode = async otp => {
        setError("");
        try {
            await api.post("/api/auth/profile/verify-otp", { otp });
            goHome();
        } catch (err) {
            showError(err);
        }
    }

    const resendCode = async () => {
        setError("");
        try {
            await api.post("/api/auth/profile/resend-otp");
            return true;
        } catch (err) {
            showError(err);
            return false;
        }
    }

    if (problem) {
        return (
            <section className="mx-auto mt-16 w-[min(420px,calc(100%-32px))] text-center">
                <Message error={problem === "login" ? "Please log in first, then open the link from your email again." : "This link is invalid or has expired."} />

                <a href={problem === "login" ? "/login" : "/"} className="mt-4 inline-block font-semibold text-brand hover:underline">
                    {problem === "login" ? "Log in" : "Back to notes"}
                </a>
            </section>
        )
    }

    if (!user) return <p className="p-10 text-center text-faint">Loading...</p>;

    const shownPhoto = preview || (user.avatarUrl && !removeImage ? user.avatarUrl : "");

    // Typing in any box hides the error message
    return (
        <div onInput={() => setError("")}>
            {sentTo ? (
                <Otp email={sentTo} entryMode="login" backLabel="Cancel and go to notes" onBack={goHome} onVerify={verifyCode} onResend={resendCode} error={error} />
            ) : (
                <AuthLayout
                    heroTitle="Update your profile"
                    heroDescription="Change your photo, name, email or password. Anything you leave alone stays the same."
                    cardBrandGap="mb-4 sm:mb-6"
                    onSubmit={handleSubmit}
                >
                    <div>
                        <h2 className={authTitle}>Your profile</h2>
                        <p className={authSubtitle}>Leave the password boxes empty to keep your password.</p>
                    </div>

                    <AuthMessage error={error} />

                    <div className="relative mx-auto mt-5 size-28">
                        <button type="button" onClick={() => fileRef.current.click()} aria-label="Change photo" className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-dashed border-soft-line bg-soft text-brand transition hover:border-brand/50">
                            {shownPhoto ? <img src={shownPhoto} alt="Profile" className="size-full object-cover" draggable="false" /> : <AuthIcon name="user" size={44} />}
                        </button>

                        {shownPhoto && (
                            <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute right-0 top-0 grid size-8 place-items-center rounded-full bg-card text-brand shadow-md transition hover:bg-soft active:scale-95">
                                <Icon name="x" size={16} />
                            </button>
                        )}
                    </div>

                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { pickPhoto(e.target.files[0]); e.target.value = ""; }} className="hidden" />

                    <button type="button" onClick={() => fileRef.current.click()} className="mx-auto mt-2 block text-sm font-medium text-brand hover:underline">
                        {shownPhoto ? "Change photo" : "Choose photo"}
                    </button>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">
                        <label className={inputWrapper}>
                            <span className="sr-only">Full name</span>
                            <AuthIcon name="user" size={20} />
                            <input className={inputField} type="text" placeholder="Full name" autoComplete="name" minLength={3} maxLength={20} value={name} onChange={event => setName(event.target.value)} required />
                        </label>

                        <label className={inputWrapper}>
                            <span className="sr-only">Email</span>
                            <AuthIcon name="mail" size={20} />
                            <input className={inputField} type="email" placeholder="Email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                        </label>

                        <label className={inputWrapper}>
                            <span className="sr-only">New password</span>
                            <AuthIcon name="lock" size={20} />
                            <input className={inputField} type={showPassword ? "text" : "password"} placeholder="New password (optional)" autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={event => setPassword(event.target.value)} />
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
                            <span className="sr-only">Confirm new password</span>
                            <AuthIcon name="lock" size={20} />
                            <input className={inputField} type={showPassword ? "text" : "password"} placeholder="Confirm new password" autoComplete="new-password" minLength={8} maxLength={64} value={confirm} onChange={event => setConfirm(event.target.value)} />
                        </label>

                        <p className="text-center text-xs text-faint">Changing your email or password needs a verification code.</p>

                        <button type="submit" disabled={saving} className={submitButton}>
                            {saving ? "Saving..." : "Save changes"}
                        </button>
                    </div>

                    <p className={`${footerRow} mt-5 sm:mt-6`}>
                        <button type="button" onClick={goHome} className={footerLink}>Cancel</button>
                    </p>
                </AuthLayout>
            )}
        </div>
    )
}