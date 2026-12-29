import { useMemo } from "react"
import { Link } from "react-router-dom"
import Icon from "../components/Icon"

// Pinned notes come first, oldest pin on top
const byPin = (a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    if (a.isPinned) return new Date(a.pinnedAt) - new Date(b.pinnedAt)
    return 0
}

const isInTab = (note, tab) => {
    if (tab === "All Notes") return true
    if (tab === "Pinned") return note.isPinned
    if (tab === "Shared") return Boolean(note.shareToken)

    return tab === `${note.type} Notes`
}

const matches = (note, tab, search) => {
    const text = `${note.title} ${note.description}`.toLowerCase()

    return isInTab(note, tab) && text.includes(search.toLowerCase())
}

// ImageKit resizes the image when this is added to its address
const thumbnail = url => url.includes("ik.imagekit.io") ? `${url}?tr=w-800` : url

const CardButton = ({ icon, active, ...props }) => (
    <button type="button" className={`relative z-10 grid size-7 place-items-center rounded-full transition-colors hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-brand ${active ? "text-brand" : "text-muted"}`} {...props}>
        <Icon name={icon} size={15} />
    </button>
)

const NoteCard = ({ note, onDelete, onEdit, onShare }) => (
    <article className="relative isolate flex h-64 cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-200 hover:border-soft-line hover:shadow-[0_8px_24px_rgba(126,7,7,0.10)] has-[h3>a:focus-visible]:outline-2 has-[h3>a:focus-visible]:outline-brand max-sm:h-auto">
        {note.image && <img src={thumbnail(note.image)} alt="" loading="lazy" decoding="async" className="h-28 w-full shrink-0 object-cover max-sm:h-40" draggable="false" />}

        <div className="min-h-0 flex-1 overflow-hidden p-3.5">
            <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand">
                    <Icon name={note.type === "Image" ? "image" : "text"} size={13} />
                    {note.type} Note
                </span>
                {note.isPinned && <span title="Pinned" className="text-brand"><Icon name="pin" size={15} /></span>}
            </div>

            <h3 className="mt-1.5 truncate text-base font-semibold text-ink">
                {/* The stretched link makes the whole card clickable */}
                <Link to={`/${note._id}`} className="after:absolute after:inset-0">{note.title}</Link>
            </h3>

            {note.description
                ? <p className={`mt-1 text-[13px] leading-[22px] text-muted wrap-break-word max-sm:line-clamp-3 ${note.image ? "line-clamp-1" : "line-clamp-6"}`}>{note.description}</p>
                : <p className="mt-1 text-[13px] italic leading-[22px] text-faint">No description</p>}
        </div>

        <div className="flex items-center justify-between gap-1 py-1.5 pl-3 pr-1.5">
            <span className="min-w-0 whitespace-nowrap text-[11px] tracking-tight text-faint">{note.date} · {note.time}</span>

            <div className="flex shrink-0">
                <CardButton icon="edit" onClick={() => onEdit(note)} title="Edit note" aria-label={`Edit ${note.title}`} />
                <CardButton icon="share" active={Boolean(note.shareToken)} onClick={() => onShare(note)} title={note.shareToken ? "Shared" : "Share note"} aria-label={`Share ${note.title}`} />
                <CardButton icon="trash" onClick={() => onDelete(note._id)} title="Delete note" aria-label={`Delete ${note.title}`} />
            </div>
        </div>
    </article>
)

const NotesGrid = ({ notes, tab, search, ...actions }) => {
    const visible = useMemo(
        () => notes.filter(note => matches(note, tab, search)).sort(byPin),
        [notes, tab, search]
    )

    if (!visible.length) {
        return (
            <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-soft text-brand">
                    <Icon name={search ? "search" : "file"} size={28} />
                </span>
                <p className="mt-4 text-base font-semibold text-ink">No notes found</p>
                <p className="mt-1 text-sm text-faint">{search ? "Try a different word." : "Notes you add will show up here."}</p>
            </div>
        )
    }

    return (
        <div className="-mt-1 grid h-full grid-cols-1 content-start items-start gap-3 overflow-y-auto pt-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {visible.map(note => <NoteCard key={`${note._id}-${note.updatedAt}`} note={note} {...actions} />)}
        </div>
    )
}

export default NotesGrid