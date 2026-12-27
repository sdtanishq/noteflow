import { useRef, useState } from "react"
import AuthLayout from "./AuthLayout"
import { AuthHeading, AuthIcon, AuthMessage, Footer, FooterLink, SubmitButton } from "./AuthFields"

const emptyCode = ["", "", "", "", "", ""]

const OtpForm = ({ email, entryMode, onBack, onVerify, onResend, error }) => {
    const [digits, setDigits] = useState(emptyCode)
    const [resent, setResent] = useState(false)
    const boxes = useRef([])

    const typeDigit = (index, value) => {
        const digit = value.replace(/\D/g, "").slice(-1)
        setDigits(digits.map((old, i) => i === index ? digit : old))
        if (digit && index < 5) boxes.current[index + 1].focus()
    }

    const goBackOnBackspace = (index, event) => {
        if (event.key === "Backspace" && !digits[index] && index > 0) boxes.current[index - 1].focus()
    }

    const pasteCode = event => {
        event.preventDefault()
        const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
        if (pasted) setDigits(emptyCode.map((_, i) => pasted[i] || ""))
    }

    const submit = event => {
        event.preventDefault()
        onVerify(digits.join(""))
    }

    const resend = async () => {
        const sent = await onResend()
        setResent(sent)
        if (!sent) return

        setDigits(emptyCode)
        boxes.current[0].focus()
    }

    return (
        <AuthLayout title="Verify your email" description="One quick verification keeps your noteflow account secure and ready for your ideas." onSubmit={submit}>
            <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-soft text-brand shadow-[inset_0_0_0_1px_var(--soft-line)]">
                <AuthIcon name="mail" size={25} />
            </div>

            <AuthHeading className="text-center" title="Check your email" subtitle="Enter the 6-digit verification code sent to">
                <strong className="mt-1 block max-w-full truncate text-[15px] font-semibold text-ink">{email}</strong>
            </AuthHeading>

            <AuthMessage error={error} />

            <div className="mt-5 grid grid-cols-6 gap-2 sm:mt-6 sm:gap-3">
                {digits.map((digit, index) => (
                    <input
                        key={index}
                        ref={box => { boxes.current[index] = box }}
                        value={digit}
                        onChange={event => typeDigit(index, event.target.value)}
                        onKeyDown={event => goBackOnBackspace(index, event)}
                        onPaste={pasteCode}
                        inputMode="numeric"
                        required
                        aria-label={`Verification code digit ${index + 1}`}
                        className="aspect-square w-full min-w-0 rounded-lg border border-soft-line bg-field text-center text-[19px] font-semibold text-ink caret-brand outline-none transition duration-200 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:rounded-[10px] sm:text-[22px]"
                    />
                ))}
            </div>

            <SubmitButton className="mt-5">Verify &amp; Continue</SubmitButton>

            <Footer className="mt-4 flex-wrap sm:mt-5">
                {resent ? "A new code was sent." : "Didn't receive the code?"}
                <FooterLink onClick={resend}>{resent ? "Send again" : "Resend code"}</FooterLink>
            </Footer>

            <button type="button" onClick={onBack} className="mx-auto mt-3 block border-0 bg-transparent px-2 py-1 text-[13px] text-muted hover:text-brand">
                Back to {entryMode === "login" ? "log in" : "sign up"}
            </button>
        </AuthLayout>
    )
}

export default OtpForm