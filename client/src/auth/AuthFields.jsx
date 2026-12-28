import Message from "../components/Message"

const icons = {
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
    eye: <><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z" /><circle cx="12" cy="12" r="2.5" /></>,
    "eye-off": <path d="m3 3 18 18M10.6 7.1A10.7 10.7 0 0 1 12 7c6 0 9.5 5 9.5 5a16 16 0 0 1-2.1 2.4M6.2 6.2C3.8 7.7 2.5 12 2.5 12s3.5 5 9.5 5c1 0 2-.1 2.8-.4M9.9 9.9a3 3 0 0 0 4.2 4.2" />
}

export const AuthIcon = ({ name, size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[name]}
    </svg>
)

export const AuthHeading = ({ title, subtitle, className, children }) => (
    <div className={`max-sm:text-center ${className || ""}`}>
        <h2 className="mb-1.5 text-2xl font-semibold leading-tight tracking-[-0.6px] text-ink sm:text-[28px]">{title}</h2>
        <p className="text-sm leading-normal text-muted sm:text-[15px]">{subtitle}</p>
        {children}
    </div>
)

export const AuthMessage = props => <Message className="mt-4 sm:mt-5" {...props} />

export const FieldList = ({ children }) => (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4">{children}</div>
)

export const Field = ({ icon, label, children, ...inputProps }) => (
    <label className="flex h-12 w-full min-w-0 items-center gap-3 rounded-[11px] border border-soft-line bg-field px-4 text-muted transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-brand focus-within:text-brand focus-within:ring-4 focus-within:ring-brand/10 sm:h-13 max-sm:border-ink/10 max-sm:bg-card">
        <span className="sr-only">{label}</span>
        <AuthIcon name={icon} />
        <input className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint placeholder:opacity-100" placeholder={label} required {...inputProps} />
        {children}
    </label>
)

export const PasswordToggle = ({ shown, onToggle }) => (
    <button type="button" onClick={onToggle} aria-label={shown ? "Hide password" : "Show password"} className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg border-0 bg-transparent p-0 text-muted hover:bg-soft hover:text-brand">
        <AuthIcon name={shown ? "eye-off" : "eye"} />
    </button>
)

export const SubmitButton = ({ className = "", ...props }) => (
    <button type="submit" className={`h-12 w-full rounded-[10px] border-0 bg-linear-to-br from-[#4a0303] to-[#7e0707] font-semibold text-white shadow-[0_6px_16px_rgba(126,7,7,.25)] transition duration-200 hover:-translate-y-px hover:shadow-[0_10px_22px_rgba(126,7,7,.32)] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none max-sm:rounded-full max-sm:shadow-none ${className}`} {...props} />
)

export const Footer = ({ className, children }) => (
    <p className={`flex items-center justify-center gap-1.5 text-sm text-muted ${className}`}>{children}</p>
)

export const FooterLink = props => (
    <button type="button" className="border-0 bg-transparent p-0.5 font-semibold text-brand hover:underline" {...props} />
)