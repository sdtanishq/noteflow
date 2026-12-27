import { useState } from "react"
import { useLocation } from "react-router-dom"
import api, { errorText } from "../api"
import compressAvatar from "../compressAvatar"
import { ForgotForm, LoginForm, SignUpForm } from "./AuthForms"
import OtpForm from "./OtpForm"
import PhotoStep from "./PhotoStep"

const AuthPage = () => {
    const notice = useLocation().state?.notice
    const [mode, setMode] = useState("login")
    const [entryMode, setEntryMode] = useState("login")
    const [values, setValues] = useState({ name: "", email: "", password: "" })
    const [photo, setPhoto] = useState(null)
    const [preview, setPreview] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const { email, password } = values
    const setField = (field, value) => setValues(old => ({ ...old, [field]: value }))

    const goTo = nextMode => {
        setError("")
        setMode(nextMode)
    }

    const switchForm = () => {
        const nextMode = mode === "signup" ? "login" : "signup"
        setEntryMode(nextMode)
        goTo(nextMode)
    }

    const openForgot = () => {
        setSent(false)
        goTo("forgot")
    }

    const send = async (task, onFail) => {
        if (loading) return
        setError("")
        setLoading(true)

        try {
            await task()
        } catch (err) {
            setError(errorText(err))
            onFail?.()
        } finally {
            setLoading(false)
        }
    }

    const logIn = event => {
        event.preventDefault()
        send(async () => {
            await api.post("/api/auth/login", { email, password })
            setEntryMode("login")
            setMode("otp")
        })
    }

    // Details are checked before the photo step so mistakes show on the sign-up screen
    const checkSignUp = event => {
        event.preventDefault()
        send(async () => {
            await api.post("/api/auth/check-signup", values)
            setEntryMode("signup")
            setMode("photo")
        })
    }

    const register = () => send(async () => {
        await api.post("/api/auth/register", values)
        setMode("otp")
    }, () => setMode("signup"))

    const sendResetLink = event => {
        event.preventDefault()
        send(async () => {
            await api.post("/api/auth/forgot-password", { email })
            setSent(true)
        })
    }

    const pickPhoto = async file => {
        if (!file) return
        setError("")

        try {
            const small = await compressAvatar(file)
            setPhoto(small)
            setPreview(URL.createObjectURL(small))
        } catch {
            setError("Could not read this image")
        }
    }

    const removePhoto = () => {
        setPhoto(null)
        setPreview("")
    }

    const submitPhoto = event => {
        event.preventDefault()
        register()
    }

    const skipPhoto = () => {
        removePhoto()
        register()
    }

    // The photo can only be uploaded once logged in. If it fails, it can be added later.
    const uploadPhoto = async () => {
        const data = new FormData()
        data.append("image", photo)
        await api.put("/api/auth/avatar", data).catch(() => { })
    }

    const verifyOtp = async otp => {
        setError("")
        try {
            await api.post("/api/auth/verify-otp", { email, otp })
            if (photo && entryMode === "signup") await uploadPhoto()
            window.location.assign("/")
        } catch (err) {
            setError(errorText(err))
        }
    }

    const resendOtp = async () => {
        setError("")
        try {
            await api.post("/api/auth/resend-otp", { email })
            return true
        } catch (err) {
            setError(err.response?.status === 429 ? "Please wait before requesting a new code" : errorText(err))
            return false
        }
    }

    const formProps = { values, setField, error }

    const renderScreen = () => {
        if (mode === "signup") return <SignUpForm {...formProps} onSubmit={checkSignUp} onSwitch={switchForm} />
        if (mode === "forgot") return <ForgotForm {...formProps} onSubmit={sendResetLink} onBack={() => goTo("login")} sent={sent} loading={loading} />
        if (mode === "photo") return <PhotoStep preview={preview} onPick={pickPhoto} onRemove={removePhoto} onContinue={submitPhoto} onSkip={skipPhoto} onBack={() => goTo("signup")} loading={loading} error={error} />
        if (mode === "otp") return <OtpForm email={email} entryMode={entryMode} onBack={() => goTo(entryMode)} onVerify={verifyOtp} onResend={resendOtp} error={error} />

        return <LoginForm {...formProps} onSubmit={logIn} onSwitch={switchForm} onForgot={openForgot} notice={notice} />
    }

    // Typing in any box hides the error message
    return <div onInput={() => setError("")}>{renderScreen()}</div>
}

export default AuthPage