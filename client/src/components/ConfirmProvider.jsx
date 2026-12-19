import { createContext, useContext, useRef, useState } from "react"
import Icon from "./Icon"

const ConfirmContext = createContext(null)

export const useConfirm = () => useContext(ConfirmContext)

export const ConfirmProvider = ({ children }) => {
    const dialogRef = useRef(null);
    const resolver = useRef(null);
    const [options, setOptions] = useState({});
    const [copied, setCopied] = useState(false);

    const confirm = opts => new Promise(resolve => {
        resolver.current = resolve;
        setCopied(false);
        setOptions(opts);
        dialogRef.current.returnValue = "";
        dialogRef.current.showModal();
    });

    // Runs whenever the dialog closes. It is "yes" only if Confirm was clicked.
    const handleClose = () => resolver.current(dialogRef.current.returnValue === "yes");

    const copyLink = async () => {
        await navigator.clipboard.writeText(options.link);
        setCopied(true);
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            <dialog
                ref={dialogRef}
                onClose={handleClose}
                onClick={e => { if (e.target === dialogRef.current) dialogRef.current.close(); }}
                className="m-auto w-[min(400px,calc(100%-32px))] rounded-2xl border border-[#f3dcdc] bg-white p-0 shadow-[0_20px_60px_rgba(126,7,7,0.18)] backdrop:bg-[#111633]/40 backdrop:backdrop-blur-xs"
            >
                <form method="dialog" className="p-5 text-center sm:p-6">
                    <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-[#fbf1f1] text-[#7e0707] shadow-[inset_0_0_0_1px_#f3dcdc]">
                        <Icon name={options.icon || "trash"} size={22} />
                    </div>

                    <h2 className="mb-1.5 text-lg font-semibold text-[#111633]">{options.title}</h2>
                    <p className="text-sm leading-normal text-[#687796]">{options.message}</p>

                    {options.link && (
                        <div className="mt-4 flex gap-2">
                            <input readOnly value={options.link} onFocus={e => e.target.select()} aria-label="Share link" className="h-11 min-w-0 flex-1 select-text rounded-[10px] border border-[#d8e3ed] bg-[#fbfdff] px-3 text-sm text-[#1c2544] outline-none focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10" />

                            <button type="button" onClick={copyLink} aria-label="Copy link" className="grid size-11 shrink-0 place-items-center rounded-[10px] border border-[#f0d4d4] bg-[#fbf1f1] text-[#7e0707] transition hover:bg-[#f7e3e3] active:scale-95">
                                <Icon name={copied ? "check" : "copy"} size={18} />
                            </button>
                        </div>
                    )}

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button value="no" className="h-11 rounded-[10px] border border-[#d8e3ed] bg-white text-sm font-medium text-[#465575] transition hover:bg-[#f8fafc] active:scale-[0.98]">
                            {options.cancelText || "Cancel"}
                        </button>

                        <button value="yes" className="h-11 rounded-[10px] bg-linear-to-br from-[#4a0303] to-[#7e0707] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] transition hover:opacity-90 active:scale-[0.98]">
                            {options.confirmText || "Confirm"}
                        </button>
                    </div>
                </form>
            </dialog>
        </ConfirmContext.Provider>
    )
}