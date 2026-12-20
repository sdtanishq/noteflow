import { useEffect, useRef } from "react"
import NoteForm from "../sections/NoteForm"

const NoteDialog = ({ open, note, onClose, onCreated, onUpdated }) => {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        // text-ink is needed because a <dialog> sets its own text color
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={e => { if (e.target === ref.current) ref.current.close(); }}
            className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-16px)] max-w-110 overflow-y-auto rounded-2xl border border-soft-line bg-card p-4 text-ink shadow-[0_20px_60px_rgba(126,7,7,0.18)] backdrop:bg-[#111633]/40 backdrop:backdrop-blur-xs"
        >
            {open && (
                <NoteForm
                    key={note?._id ?? "new"}
                    note={note}
                    onCreated={saved => { onCreated(saved); onClose(); }}
                    onUpdated={saved => { onUpdated(saved); onClose(); }}
                    onCancel={onClose}
                />
            )}
        </dialog>
    )
}

export default NoteDialog