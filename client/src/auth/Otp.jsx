import { useRef, useState } from "react";
import { AuthIcon, AuthLayout, authSubtitle, authTitle, footerLink, footerRow, submitButton } from "./AuthShared";

export default function Otp({ email, entryMode, onBack, onVerify, onResend, error }) {

    const [resent, setResent] = useState(false);
    const [otp, setOtp] = useState(Array(6).fill(""));
    const boxes = useRef([]);

    const updateOtp = (index, value) => {
        const digit = value.replace(/\D/g, "").slice(-1);
        setOtp(otp.map((item, i) => (i === index ? digit : item)));
        if (digit && index < 5) boxes.current[index + 1].focus();
    }

    const handleKeyDown = (index, event) => {
        if (event.key === "Backspace" && !otp[index] && index > 0) boxes.current[index - 1].focus();
    }

    const handlePaste = event => {
        event.preventDefault();
        const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        if (digits) setOtp(Array.from({ length: 6 }, (_, i) => digits[i] || ""));
    }

    const handleSubmit = event => {
        event.preventDefault();
        onVerify(otp.join(""));
    }

    const handleResend = async () => {
        const sent = await onResend();
        setResent(sent);

        if (sent) {
            setOtp(Array(6).fill(""));
            boxes.current[0].focus();
        }
    };

    return (
        <AuthLayout
            heroTitle="Verify your email"
            heroDescription="One quick verification keeps your noteflow account secure and ready for your ideas."
            cardBrandGap="mb-4 sm:mb-6"
            onSubmit={handleSubmit}
        >

            <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-[#fbf1f1] text-[#7e0707] shadow-[inset_0_0_0_1px_#f3dcdc]">
                <AuthIcon name="mail" size={25} />
            </div>

            <div className="text-center">
                <h2 className={authTitle}>Check your email</h2>
                <p className={authSubtitle}>Enter the 6-digit verification code sent to</p>
                <strong className="mt-1 block max-w-full truncate text-[15px] font-semibold text-[#5a3a3a]">
                    {email}
                </strong>
            </div>

            <div className="mt-5 grid grid-cols-6 gap-2 sm:mt-6 sm:gap-3">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        ref={el => { boxes.current[index] = el; }}
                        value={digit}
                        onChange={e => updateOtp(index, e.target.value)}
                        onKeyDown={e => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        inputMode="numeric"
                        required
                        aria-label={`Verification code digit ${index + 1}`}
                        className="aspect-square w-full min-w-0 rounded-lg border border-[#efd6d6] bg-white text-center text-[19px] font-semibold text-[#2b0a0a] caret-[#7e0707] outline-none transition duration-200 focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:rounded-[10px] sm:text-[22px]"
                    />
                ))}
            </div>

            <button type="submit" className={`${submitButton} mt-5`}>
                Verify &amp; Continue
            </button>

            {error && <p role="alert" className="mt-3 text-center text-sm text-red-700">{error}</p>}

            <p className={`${footerRow} mt-4 flex-wrap sm:mt-5`}>
                {resent ? "A new code was sent." : "Didn't receive the code?"}
                <button type="button" className={footerLink} onClick={handleResend}>{resent ? "Send again" : "Resend code"}</button>
            </p>

            <button type="button" className="mx-auto mt-3 block border-0 bg-transparent px-2 py-1 text-[13px] text-[#8a6f6f] hover:text-[#7e0707]" onClick={onBack}>
                Back to {entryMode === "login" ? "log in" : "sign up"}
            </button>
        </AuthLayout>
    )
}