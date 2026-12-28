import { Link, useParams } from "react-router-dom"
import Icon from "../components/Icon"
import Message from "../components/Message"

const button = "flex h-9 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors hover:bg-soft hover:text-brand sm:flex-none sm:px-3.5"

const ActionButton = ({ icon, text, color = "text-muted", ...props }) => (
    <button type="button" className={`${button} ${color}`} {...props}>
        <Icon name={icon} size={17} />
        <span className="max-sm:hidden">{text}</span>
    </button>
)

const NotePage = ({ notes, loading, onPin, onPdf, onEdit, onShare, onDelete }) => {
    const { id } = useParams()
    const note = notes.find(item => item._id === id)

    if (!note && loading) return <p className="p-10 text-center text-faint">Loading...</p>
    if (!note) return <Message error="Note not found." className="mx-auto mt-10 w-[min(420px,calc(100%-32px))]" />

    return (
        <section className="mx-auto w-[calc(100%-16px)] pt-3 pb-6 sm:w-[min(820px,calc(100%-32px))] sm:pt-6 sm:pb-12">
            <Link to="/" className="mb-5 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-medium text-muted transition-colors hover:border-soft-line hover:bg-soft hover:text-brand">
                <Icon name="back" size={16} /> Back to notes
            </Link>

            <div key={note.updatedAt} className="rounded-3xl border border-line bg-card p-4 shadow-[0_10px_30px_rgba(82,101,137,0.08)] sm:p-7">
                <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-brand">
                            <Icon name={note.type === "Image" ? "image" : "text"} size={18} />
                        </span>
                        <p className="text-xs text-faint">
                            <b className="block text-sm font-semibold text-ink">{note.type} Note</b>
                            {note.date} · {note.time}
                        </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-full border border-line p-1">
                        <ActionButton icon={note.isPinned ? "pinOff" : "pin"} text={note.isPinned ? "Unpin" : "Pin"} onClick={() => onPin(note)} aria-label={note.isPinned ? "Unpin note" : "Pin note"} />
                        <ActionButton icon="download" text="PDF" onClick={() => onPdf(note)} aria-label="Download PDF" />
                        <ActionButton icon="edit" text="Edit" onClick={() => onEdit(note)} aria-label="Edit note" />
                        <ActionButton icon="share" text={note.shareToken ? "Shared" : "Share"} color={note.shareToken ? "text-brand" : "text-muted"} onClick={() => onShare(note)} aria-label="Share note" />
                        <ActionButton icon="trash" text="Delete" color="text-brand" onClick={() => onDelete(note._id)} aria-label="Delete note" />
                    </div>
                </div>

                <h1 className="mt-5 wrap-break-word text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{note.title}</h1>

                {note.image && <img src={note.image} alt={note.title} className="mt-5 block aspect-4/3 w-full rounded-2xl object-cover sm:aspect-auto sm:max-h-105" draggable="false" />}

                {note.description && <p className="mt-5 wrap-break-word text-base leading-relaxed text-ink select-text sm:text-lg">{note.description}</p>}
            </div>
        </section>
    )
}

export default NotePage