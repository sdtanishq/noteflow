import { useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";
import SignUp from "./SignUp";
import Login from "./Login";
import Otp from "./Otp";
import ForgotPassword from "./ForgetPassword";

export default function Authentication() {

    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [entryMode, setEntryMode] = useState("login");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const notice = useLocation().state?.notice;

    const switchMode = () => {
        const nextMode = mode === "signup" ? "login" : "signup";
        setError("");
        setMode(nextMode);
        setEntryMode(nextMode);
    }

    const showError = err => setError(err.response?.data?.message || "Something went wrong");

    const handleSubmit = async event => {
        event.preventDefault();
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            if (mode === "signup") await api.post("/api/auth/register", { name, email, password });
            else await api.post("/api/auth/login", { email, password });
            setEntryMode(mode);
            setMode("otp");
        } catch (err) {
            showError(err);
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

    const verifyOtp = async otp => {
        setError("");
        try {
            await api.post("/api/auth/verify-otp", { email, otp });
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

    if (mode === "signup") return <SignUp name={name} setName={setName} email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} error={error} />

    if (mode === "otp") return <Otp email={email} entryMode={entryMode} onBack={() => { setError(""); setMode(entryMode); }} onVerify={verifyOtp} onResend={resendOtp} error={error} />

    if (mode === "forgot") return <ForgotPassword email={email} setEmail={setEmail} onSubmit={handleForgot} onBack={() => { setError(""); setMode("login"); }} error={error} sent={sent} loading={loading} />

    return <Login email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} onForgot={() => { setError(""); setSent(false); setMode("forgot"); }} notice={notice} error={error} />
}