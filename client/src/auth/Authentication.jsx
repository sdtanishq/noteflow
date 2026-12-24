import { useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";
import compressAvatar from "../utils/compressAvatar";
import SignUp from "./SignUp";
import Login from "./Login";
import Otp from "./Otp";
import ForgotPassword from "./ForgetPassword";
import ProfilePhoto from "./ProfilePhoto";

export default function Authentication() {

    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [entryMode, setEntryMode] = useState("login");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [photo, setPhoto] = useState(null);
    const [preview, setPreview] = useState("");
    const notice = useLocation().state?.notice;

    const switchMode = () => {
        const nextMode = mode === "signup" ? "login" : "signup";
        setError("");
        setMode(nextMode);
        setEntryMode(nextMode);
    }

    const showError = err => setError(err.response?.data?.message || "Something went wrong");

    // Sign up only moves to the photo step. The code is sent after it.
    // Sign up checks the details first, so mistakes show on the sign-up page. The code is sent after the photo step.
    const handleSubmit = async event => {
        event.preventDefault();
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            if (mode === "signup") {
                await api.post("/api/auth/check-signup", { name, email, password });
                setEntryMode("signup");
                setMode("photo");
            } else {
                await api.post("/api/auth/login", { email, password });
                setEntryMode("login");
                setMode("otp");
            }
        } catch (err) {
            showError(err);
        } finally {
            setLoading(false)
        }
    }

    // Creates the account and sends the code. A problem sends the person back to the sign-up page.
    const sendSignupCode = async event => {
        event?.preventDefault();
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            await api.post("/api/auth/register", { name, email, password });
            setMode("otp");
        } catch (err) {
            showError(err);
            setMode("signup");
        } finally {
            setLoading(false)
        }
    }

    const handleForgot = async event => {
        event.preventDefault();
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            await api.post("/api/auth/forgot-password", { email });
            setSent(true);
        } catch (err) {
            showError(err);
        } finally {
            setLoading(false)
        }
    }

    const pickPhoto = async file => {
        if (!file) return;
        setError("");

        try {
            const small = await compressAvatar(file);
            setPhoto(small);
            setPreview(URL.createObjectURL(small));
        } catch {
            setError("Could not read this image");
        }
    }

    const removePhoto = () => {
        setPhoto(null);
        setPreview("");
    }

    const verifyOtp = async otp => {
        setError("");
        try {
            await api.post("/api/auth/verify-otp", { email, otp });

            // The photo is uploaded now that the person is logged in. If it fails, they can add it later.
            if (photo && entryMode === "signup") {
                const data = new FormData();
                data.append("image", photo);
                await api.put("/api/auth/avatar", data).catch(() => { });
            }

            window.location.assign("/");
        } catch (err) {
            showError(err);
        }
    }

    const resendOtp = async () => {
        setError("");
        try {
            await api.post("/api/auth/resend-otp", { email });
            return true;
        } catch (err) {
            if (err.response?.status === 429) setError("Please wait before requesting a new code");
            else showError(err);
            return false;
        }
    }

    const renderPage = () => {
        if (mode === "signup") return <SignUp name={name} setName={setName} email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} error={error} />

        if (mode === "photo") return <ProfilePhoto preview={preview} onPick={pickPhoto} onRemove={removePhoto} onContinue={sendSignupCode} onSkip={() => { removePhoto(); sendSignupCode(); }} onBack={() => { setError(""); setMode("signup"); }} loading={loading} error={error} />

        if (mode === "otp") return <Otp email={email} entryMode={entryMode} onBack={() => { setError(""); setMode(entryMode); }} onVerify={verifyOtp} onResend={resendOtp} error={error} />

        if (mode === "forgot") return <ForgotPassword email={email} setEmail={setEmail} onSubmit={handleForgot} onBack={() => { setError(""); setMode("login"); }} error={error} sent={sent} loading={loading} />

        return <Login email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} onForgot={() => { setError(""); setSent(false); setMode("forgot"); }} notice={notice} error={error} />
    }

    // Typing in any box hides the error message
    return <div onInput={() => setError("")}>{renderPage()}</div>
}