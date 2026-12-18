import { createContext, useContext, useRef, useState } from "react"
import Icon from "./Icon"

const ConfirmContext = createContext(null)

export const useConfirm = () => useContext(ConfirmContext)

export const ConfirmProvider = ({ children }) => {
    const dialogRef = useRef(null);
    const resolver = useRef(null);
    const [options, setOptions] = useState({});

    const confirm = opts => new Promise(resolve => {
        resolver.current = resolve;
        setOptions(opts);
        dialogRef.current.showModal();
    });

    const handleConfirm = () => {
        resolver.current?.(true);
        resolver.current = null;
        dialogRef.current.close();
    };

    // Runs on Cancel, Esc and backdrop click
    const handleClose = () => {
        resolver.current?.(false);
        resolver.current = null;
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
                <div className="p-5 text-center sm:p-6">
                    <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-[#fbf1f1] text-[#7e0707] shadow-[inset_0_0_0_1px_#f3dcdc]">
                        <Icon name={options.icon || "trash"} size={22} />
                    </div>

                    <h2 className="mb-1.5 text-lg font-semibold text-[#111633]">{options.title}</h2>
                    <p className="text-sm leading-normal text-[#687796]">{options.message}</p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button type="button" onClick={() => dialogRef.current.close()} className="h-11 rounded-[10px] border border-[#d8e3ed] bg-white text-sm font-medium text-[#465575] transition hover:bg-[#f8fafc] active:scale-[0.98]">
                            {options.cancelText || "Cancel"}
                        </button>

                        <button type="button" onClick={handleConfirm} className="h-11 rounded-[10px] bg-linear-to-br from-[#4a0303] to-[#7e0707] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] transition hover:opacity-90 active:scale-[0.98]">
                            {options.confirmText || "Confirm"}
                        </button>
                    </div>
                </div>
            </dialog>
        </ConfirmContext.Provider>
    )
}