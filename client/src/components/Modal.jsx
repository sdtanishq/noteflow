import { useEffect, useRef } from "react"

const Modal = ({ open, onClose, className, children }) => {
    const ref = useRef(null)

    useEffect(() => {
        const dialog = ref.current
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    const closeOnBackdropClick = event => {
        if (event.target === ref.current) ref.current.close()
    }

    return (
        // text-ink is needed because a <dialog> sets its own text color
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={closeOnBackdropClick}
            className={`m-auto max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-soft-line bg-card text-ink shadow-[0_20px_60px_rgba(126,7,7,0.18)] backdrop:bg-[#111633]/40 backdrop:backdrop-blur-xs ${className}`}
        >
            {open && children}
        </dialog>
    )
}

export default Modal