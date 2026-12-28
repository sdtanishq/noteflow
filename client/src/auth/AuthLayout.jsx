const Brand = ({ imageSize, textSize }) => (
    <div className="inline-flex items-center gap-2.75 whitespace-nowrap">
        <img src="/noteflow.png" alt="" draggable="false" className={`${imageSize} shrink-0 object-contain object-left dark:brightness-175`} />
        <strong className={`${textSize} font-brand text-xl font-semibold tracking-wide text-brand md:text-[25px]`}>noteflow</strong>
    </div>
)

// Uses theme colors so it follows dark mode
const NotesIllustration = () => (
    <svg viewBox="130 20 500 250" preserveAspectRatio="xMinYMid meet" className="block h-full w-full">
        <rect x="130" y="20" width="500" height="250" rx="16" strokeWidth="2" className="fill-card stroke-soft-line" />
        <line x1="130" y1="52" x2="630" y2="52" strokeWidth="2" className="stroke-soft-line" />
        <circle cx="606" cy="37" r="7" className="fill-brand" />

        <rect x="146" y="66" width="120" height="190" rx="10" className="fill-soft" />
        <rect x="158" y="230" width="96" height="16" rx="6" className="fill-brand" />

        <rect x="282" y="66" width="76" height="28" rx="8" className="fill-soft" />
        <rect x="366" y="66" width="76" height="28" rx="8" className="fill-soft" />
        <rect x="450" y="66" width="76" height="28" rx="8" className="fill-soft" />

        <rect x="282" y="106" width="104" height="70" rx="10" className="fill-tint" />
        <rect x="396" y="106" width="104" height="70" rx="10" className="fill-soft" />
        <rect x="510" y="106" width="104" height="70" rx="10" className="fill-soft" />
        <rect x="282" y="186" width="104" height="70" rx="10" className="fill-soft" />
        <rect x="396" y="186" width="104" height="70" rx="10" className="fill-tint" />
        <rect x="510" y="186" width="104" height="70" rx="10" className="fill-soft" />
    </svg>
)

const AuthLayout = ({ title, description, onSubmit, onInput, children }) => (
    <main className="relative isolate min-h-screen overflow-y-auto bg-[radial-gradient(circle_at_45%_48%,#fff,#f5faff_54%,#eff7fd)] max-sm:bg-none max-sm:bg-page lg:overflow-hidden dark:bg-none dark:bg-page">
        <div className="hidden lg:absolute lg:left-[4.6%] lg:top-10 lg:block lg:text-left">
            <Brand imageSize="size-11" textSize="text-2xl sm:text-[27px]" />
        </div>

        <section className="relative mx-auto grid w-[92%] grid-cols-1 gap-6 py-6 max-sm:min-h-dvh max-sm:content-center sm:w-150 sm:max-w-[92%] md:w-170 lg:min-h-screen lg:w-[88%] lg:max-w-300 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
            <div className="relative max-sm:hidden">
                <div className="hidden h-56 w-full max-w-lg lg:block">
                    <NotesIllustration />
                </div>

                <div className="text-center lg:mt-6 lg:text-left">
                    <h1 className="mb-3 text-[27px] leading-tight text-ink sm:text-[30px] lg:text-[34px]">{title}</h1>
                    <p className="mx-auto max-w-120 text-sm text-muted sm:text-base lg:mx-0 lg:text-[18px]">{description}</p>
                </div>
            </div>

            <form onSubmit={onSubmit} onInput={onInput} className="mx-auto w-full max-w-145 rounded-2xl border border-line bg-card/90 p-5 shadow-[0_13px_38px_rgba(83,104,135,.1)] max-sm:max-w-96 max-sm:border-0 max-sm:bg-transparent max-sm:p-1 max-sm:shadow-none sm:p-9">
                <div className="mb-4 flex justify-center max-sm:mb-8 sm:mb-6">
                    <Brand imageSize="size-10.75" textSize="text-[25px] sm:text-[29px]" />
                </div>

                {children}
            </form>
        </section>
    </main>
)

export default AuthLayout