import { Link, useParams } from "react-router-dom"
import Icon from "../components/Icon"
import Message from "../components/Message"

const button = "flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border text-sm font-medium whitespace-nowrap transition duration-200 hover:-translate-y-px sm:flex-none sm:px-4"
const softColors = "border-soft-line bg-soft text-brand hover:border-brand/30 hover:bg-soft-hover"
const dangerColors = "border-[#7e0707] bg-[#7e0707] text-white hover:border-[#5a0505] hover:bg-[#5a0505]"

const ActionButton = ({ icon, text, colors = softColors, ...props }) => (
    <button type="button" className={`${button} ${colors}`} {...props}>
        <Icon name={icon} size={20} />
        <span className="max-sm:hidden">{text}</span>
    </button>
)

const NotePage = ({ notes, loading, onPin, onPdf, onEdit, onShare, onDelete }) => {
    const { id } = useParams()
    const note = notes.find(item => item._id === id)

    if (!note && loading) return <p className="p-10 text-center text-faint">Loading...</p>
    if (!note) return <Message error="Note not found." className="mx-auto mt-10 w-[min(420px,calc(100%-32px))]" />

    return (
        <section className="mx-auto w-[calc(100%-16px)] pt-3 pb-6 sm:w-[min(860px,calc(100%-32px))] sm:pt-7.5 sm:pb-17.5">
            <Link to="/" className="mb-3 inline-flex items-center gap-1.5 rounded-full border-0 bg-transparent py-2 pr-3.5 pl-2 text-muted transition duration-200 hover:bg-soft hover:text-brand sm:mb-5.5">
                <Icon name="back" size={18} /> Back to notes
            </Link>

            <div key={note.updatedAt} className="rounded-2xl border border-soft-line bg-[#fdf8f8] p-3.5 shadow-[0_14px_40px_rgba(126,7,7,0.07)] sm:rounded-[22px] sm:p-7 dark:bg-card">
                <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-soft-line bg-soft px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-brand">
                        <Icon name={note.type === "Image" ? "image" : "text"} size={14} />
                        {note.type} Note
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <ActionButton icon={note.isPinned ? "pinOff" : "pin"} text={note.isPinned ? "Unpin" : "Pin"} onClick={() => onPin(note)} aria-label={note.isPinned ? "Unpin note" : "Pin note"} />
                        <ActionButton icon="download" text="PDF" onClick={() => onPdf(note)} aria-label="Download PDF" />
                        <ActionButton icon="edit" text="Edit" onClick={() => onEdit(note)} aria-label="Edit note" />
                        <ActionButton icon="share" text="Share" onClick={() => onShare(note)} aria-label="Share note" />
                        <ActionButton icon="trash" text="Delete" colors={dangerColors} onClick={() => onDelete(note._id)} aria-label="Delete note" />
                    </div>
                </div>

                <h1 className="m-0 mb-4 wrap-break-word text-[28px] leading-[1.15] font-semibold tracking-[-1px] text-ink min-[400px]:text-[32px] sm:mb-6 sm:text-[clamp(34px,4vw,48px)] sm:leading-[1.1] sm:tracking-[-1.6px]">
                    {note.title}
                </h1>

                {note.image && <img src={note.image} alt={note.title} className="block aspect-4/3 w-full rounded-xl object-cover shadow-[0_10px_30px_rgba(126,7,7,0.10)] sm:aspect-auto sm:max-h-130 sm:rounded-[17px]" draggable="false" />}

                <p className="mt-4 mb-5 max-w-205 wrap-break-word text-base leading-[1.5] text-ink sm:mt-6.25 sm:mb-7 sm:text-xl sm:leading-[1.45] select-text">
                    {note.description}
                </p>

                <div className="flex items-center gap-2.5 border-t border-line pt-3 text-xs text-faint sm:pt-4 sm:text-sm">
                    {note.date}
                    <span className="size-1.5 rounded-full bg-brand/40" />
                    {note.time}
                </div>
            </div>
        </section>
    )
}

export default NotePage