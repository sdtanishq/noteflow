export function Brand({ compact = false }) {
    const imageSize = compact ? "size-11" : "size-10.75"
    const textSize = compact ? "text-2xl sm:text-[27px]" : "text-[25px] sm:text-[29px]"

    return (
        <div className="inline-flex items-center gap-2.75 whitespace-nowrap">
            <img src="/noteflow.png" alt="" draggable="false" className={`${imageSize} shrink-0 object-contain object-left dark:brightness-175`} />
            <strong className={`${textSize} font-brand text-xl font-semibold tracking-wide text-brand md:text-[25px]`}>
                noteflow
            </strong>
        </div>
    )
}

// The drawing uses theme colors, so it changes with dark mode
function NotesIllustration() {
    return (
        <svg viewBox="130 20 500 250" preserveAspectRatio="xMinYMid meet" className="block h-full w-full">
            {/* Window */}
            <rect x="130" y="20" width="500" height="250" rx="16" strokeWidth="2" className="fill-card stroke-soft-line" />

            {/* Header */}
            <line x1="130" y1="52" x2="630" y2="52" strokeWidth="2" className="stroke-soft-line" />
            <circle cx="606" cy="37" r="7" className="fill-brand" />

            {/* Sidebar */}
            <rect x="146" y="66" width="120" height="190" rx="10" className="fill-soft" />
            <rect x="158" y="230" width="96" height="16" rx="6" className="fill-brand" />

            {/* Stats */}
            <rect x="282" y="66" width="76" height="28" rx="8" className="fill-soft" />
            <rect x="366" y="66" width="76" height="28" rx="8" className="fill-soft" />
            <rect x="450" y="66" width="76" height="28" rx="8" className="fill-soft" />

            {/* Notes */}
            <rect x="282" y="106" width="104" height="70" rx="10" className="fill-tint" />
            <rect x="396" y="106" width="104" height="70" rx="10" className="fill-soft" />
            <rect x="510" y="106" width="104" height="70" rx="10" className="fill-soft" />
            <rect x="282" y="186" width="104" height="70" rx="10" className="fill-soft" />
            <rect x="396" y="186" width="104" height="70" rx="10" className="fill-tint" />
            <rect x="510" y="186" width="104" height="70" rx="10" className="fill-soft" />
        </svg>
    )
}

export function AuthLayout({ heroTitle, heroDescription, cardMinH = "", cardBrandGap = "", onSubmit, children }) {
    return (
        <main className="relative isolate min-h-screen overflow-y-auto bg-[radial-gradient(circle_at_45%_48%,#fff,#f5faff_54%,#eff7fd)] lg:overflow-hidden dark:bg-none dark:bg-page">

            {/* Top brand */}
            <div className="hidden lg:absolute lg:left-[4.6%] lg:top-10 lg:block lg:text-left">
                <Brand compact />
            </div>

            <section className="relative mx-auto grid w-[92%] grid-cols-1 gap-6 py-6 sm:w-150 sm:max-w-[92%] md:w-170 lg:min-h-screen lg:w-[88%] lg:max-w-300 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">

                {/* Left */}
                <div className="relative">

                    {/* Illustration (desktop only) */}
                    <div className="hidden h-56 w-full max-w-lg lg:block">
                        <NotesIllustration />
                    </div>

                    <div className="text-center lg:mt-6 lg:text-left">
                        <h1 className="mb-3 text-[27px] leading-tight text-ink sm:text-[30px] lg:text-[34px]">
                            {heroTitle}
                        </h1>
                        <p className="mx-auto max-w-120 text-sm text-muted sm:text-base lg:mx-0 lg:text-[18px]">
                            {heroDescription}
                        </p>
                    </div>
                </div>

                {/* Right */}
                <form
                    onSubmit={onSubmit}
                    className={`mx-auto w-full max-w-145 rounded-2xl border border-line bg-card/90 p-5 shadow-[0_13px_38px_rgba(83,104,135,.1)] sm:p-9 ${cardMinH}`}
                >
                    <div className={`flex justify-center ${cardBrandGap}`}>
                        <Brand />
                    </div>

                    {children}
                </form>
            </section>
        </main>
    )
}

export function AuthIcon({ name, size = 20 }) {
    const paths = {
        user: <><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>,
        mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
        lock: <><rect x="5" y="10" width="14" height="11" rx="2.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
        eye: <><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z" /><circle cx="12" cy="12" r="2.5" /></>,
        "eye-off": <><path d="m3 3 18 18M10.6 7.1A10.7 10.7 0 0 1 12 7c6 0 9.5 5 9.5 5a16 16 0 0 1-2.1 2.4M6.2 6.2C3.8 7.7 2.5 12 2.5 12s3.5 5 9.5 5c1 0 2-.1 2.8-.4M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
    };

    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {paths[name]}
        </svg>
    );
}

// One message at a time: an error replaces the notice
export function AuthMessage({ error, notice }) {
    const text = error || notice;
    if (!text) return null;

    const color = error
        ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400"
        : "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400";

    return (
        <p role={error ? "alert" : "status"} className={`mt-4 rounded-[10px] border px-3 py-2.5 text-center text-sm sm:mt-5 ${color}`}>
            {text}
        </p>
    )
}

export const authTitle =
  "mb-1.5 text-2xl font-semibold leading-tight tracking-[-0.6px] text-ink sm:text-[28px]";
export const authSubtitle =
  "text-sm leading-normal text-muted sm:text-[15px]";

export const inputWrapper =
  "flex h-12 w-full min-w-0 items-center gap-3 rounded-[11px] border border-soft-line bg-field px-4 text-muted transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-brand focus-within:text-brand focus-within:ring-4 focus-within:ring-brand/10 sm:h-13";
export const inputField =
  "min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint placeholder:opacity-100";

export const submitButton =
  "h-12 w-full rounded-[10px] border-0 bg-linear-to-br from-[#4a0303] to-[#7e0707] font-semibold text-white shadow-[0_6px_16px_rgba(126,7,7,.25)] transition duration-200 hover:-translate-y-px hover:shadow-[0_10px_22px_rgba(126,7,7,.32)] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";

export const footerRow =
  "flex items-center justify-center gap-1.5 text-sm text-muted";
export const footerLink =
  "border-0 bg-transparent p-0.5 font-semibold text-brand hover:underline";