import { createPassword, rules } from "./passwordRules"

const PasswordHelper = ({ password, onGenerate }) => {
    const missing = rules.filter(rule => !rule.test(password)).map(rule => rule.label)
    const metCount = rules.length - missing.length

    return (
        <div>
            {password && (
                <>
                    <div className="flex gap-1" aria-hidden="true">
                        {rules.map((rule, index) => (
                            <span key={rule.label} className={`h-1 flex-1 rounded-full transition-colors ${index >= metCount ? "bg-ink/10" : missing.length ? "bg-amber-500" : "bg-green-600"}`} />
                        ))}
                    </div>

                    <p aria-live="polite" className={`mt-2 text-xs ${missing.length ? "text-muted" : "font-medium text-green-700 dark:text-green-400"}`}>
                        {missing.length ? <>Add <span className="font-semibold text-ink">{missing.join(", ")}</span></> : "Strong password"}
                    </p>
                </>
            )}

            <div className="mt-1 text-right">
                <button type="button" onClick={() => onGenerate(createPassword())} className="text-sm font-medium text-muted transition hover:text-brand">
                    Get strong password
                </button>
            </div>
        </div>
    )
}

export default PasswordHelper