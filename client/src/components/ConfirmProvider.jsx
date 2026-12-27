import { useRef, useState } from "react"
import Icon from "./Icon"
import { ConfirmContext } from "./useConfirm"

const button = "h-11 rounded-[10px] text-sm transition active:scale-[0.98]"

export const ConfirmProvider = ({ children }) => {
    const dialogRef = useRef(null)
    const resolver = useRef(null)
    const [options, setOptions] = useState({})
    const [copied, setCopied] = useState(false)

    const confirm = newOptions => new Promise(resolve => {
        resolver.current = resolve
        setCopied(false)
        setOptions(newOptions)
        dialogRef.current.returnValue = ""
        dialogRef.current.showModal()
    })

    // Closing any other way than the confirm button counts as "no"
    const handleClose = () => resolver.current(dialogRef.current.returnValue === "yes")

    const closeOnBackdropClick = event => {
        if (event.target === dialogRef.current) dialogRef.current.close()
    }

    const copyLink = async () => {
        await navigator.clipboard.writeText(options.link)
        setCopied(true)
    }

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            <dialog ref={dialogRef} onClose={handleClose} onClick={closeOnBackdropClick} className="m-auto w-[min(400px,calc(100%-32px))] rounded-2xl border border-soft-line bg-card p-0 text-ink shadow-[0_20px_60px_rgba(126,7,7,0.18)] backdrop:bg-[#111633]/40 backdrop:backdrop-blur-xs">
                <form method="dialog" className="p-5 text-center sm:p-6">
                    <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-soft text-brand shadow-[inset_0_0_0_1px_var(--soft-line)]">
                        <Icon name={options.icon || "trash"} size={22} />
                    </div>

                    <h2 className="mb-1.5 text-lg font-semibold text-ink">{options.title}</h2>
                    <p className="text-sm leading-normal text-muted">{options.message}</p>

                    {options.link && (
                        <div className="mt-4 flex gap-2">
                            <input readOnly value={options.link} onFocus={event => event.target.select()} aria-label="Share link" className="h-11 min-w-0 flex-1 select-text rounded-[10px] border border-line bg-field px-3 text-sm text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
                            <button type="button" onClick={copyLink} aria-label="Copy link" className="grid size-11 shrink-0 place-items-center rounded-[10px] border border-soft-line bg-soft text-brand transition hover:bg-soft-hover active:scale-95">
                                <Icon name={copied ? "check" : "copy"} size={18} />
                            </button>
                        </div>
                    )}

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button value="no" className={`${button} border border-line bg-field font-medium text-muted hover:bg-ink/5`}>
                            {options.cancelText || "Cancel"}
                        </button>
                        <button value="yes" className={`${button} bg-linear-to-br from-[#4a0303] to-[#7e0707] font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] hover:opacity-90`}>
                            {options.confirmText || "Confirm"}
                        </button>
                    </div>
                </form>
            </dialog>
        </ConfirmContext.Provider>
    )
}