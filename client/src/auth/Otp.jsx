import { useState } from "react";
import { AuthIcon, AuthLayout, authSubtitle, authTitle, footerLink, footerRow, submitButton } from "./AuthShared";

export default function Otp({ email = "you@example.com", entryMode = "login", onBack }) {

    const [resent, setResent] = useState(false);

    const handleSubmit = event => event.preventDefault();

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
                {[1, 2, 3, 4, 5, 6].map((digit) => (
                    <input
                        key={digit}
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Verification code digit ${digit}`}
                        className="aspect-square w-full min-w-0 rounded-lg border border-[#efd6d6] bg-white text-center text-[19px] font-semibold text-[#2b0a0a] caret-[#7e0707] outline-none transition duration-200 focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:rounded-[10px] sm:text-[22px]"
                    />
                ))}
            </div>

            <button type="submit" className={`${submitButton} mt-5`}>
                Verify &amp; Continue
            </button>

            <p className={`${footerRow} mt-4 flex-wrap sm:mt-5`}>
                {resent ? "A new code was sent." : "Didn't receive the code?"}
                <button type="button" className={footerLink} onClick={() => setResent(true)}>{resent ? "Send again" : "Resend code"}</button>
            </p>

            <button type="button" className="mx-auto mt-3 block border-0 bg-transparent px-2 py-1 text-[13px] text-[#8a6f6f] hover:text-[#7e0707]" onClick={onBack}>
                Back to {entryMode === "login" ? "log in" : "sign up"}
            </button>
        </AuthLayout>
    )
}