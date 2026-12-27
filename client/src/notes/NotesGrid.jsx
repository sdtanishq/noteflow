import { useMemo } from "react"
import { Link } from "react-router-dom"
import Icon from "../components/Icon"

// Pinned notes come first, oldest pin on top
const byPin = (a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    if (a.isPinned) return new Date(a.pinnedAt) - new Date(b.pinnedAt)
    return 0
}

const matches = (note, tab, search) => {
    const inTab = tab === "All Notes" || tab === `${note.type} Notes`
    const text = `${note.title} ${note.description}`.toLowerCase()

    return inTab && text.includes(search.toLowerCase())
}

// ImageKit resizes the image when this is added to its address
const thumbnail = url => url.includes("ik.imagekit.io") ? `${url}?tr=w-800` : url

const CardButton = ({ icon, ...props }) => (
    <button type="button" className="relative z-10 grid h-6.75 w-6.75 place-items-center rounded-[7px] border border-line bg-field p-0 text-muted transition duration-200 hover:-translate-y-0.5 hover:border-soft-line hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" {...props}>
        <Icon name={icon} size={15} />
    </button>
)

const NoteCard = ({ note, onDelete, onEdit, onShare }) => (
    <article className="relative isolate flex h-71.25 cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-card/90 p-3.25 shadow-[0_3px_13px_rgba(83,106,141,0.055)] transition duration-200 hover:-translate-y-0.5 hover:border-soft-line hover:shadow-[0_9px_24px_rgba(126,7,7,0.10)] has-[h3>a:focus-visible]:outline-2 has-[h3>a:focus-visible]:outline-offset-2 has-[h3>a:focus-visible]:outline-brand max-sm:h-auto max-sm:rounded-2xl max-sm:p-4">
        <div className="mb-2.25 flex min-h-7 items-start justify-between gap-1.75 max-sm:mb-3 max-sm:items-center">
            <div className="inline-flex self-start items-center gap-1.5 rounded-full border border-soft-line bg-soft px-2.25 py-1.5 text-[10px] font-semibold whitespace-nowrap text-brand max-sm:self-center max-sm:text-xs">
                <Icon name={note.type === "Image" ? "image" : "text"} size={13} />
                {note.type} Note
            </div>

            <div className="flex gap-1">
                <CardButton icon="edit" onClick={() => onEdit(note)} title="Edit note" aria-label={`Edit ${note.title}`} />
                <CardButton icon="share" onClick={() => onShare(note)} title="Share note" aria-label={`Share ${note.title}`} />
                <CardButton icon="trash" onClick={() => onDelete(note._id)} title="Delete note" aria-label={`Delete ${note.title}`} />
            </div>
        </div>

        {note.image && <img src={thumbnail(note.image)} alt="" loading="lazy" decoding="async" className="mb-2 -mt-px h-29.5 w-full rounded-lg object-cover max-sm:mb-3 max-sm:h-44 max-sm:rounded-xl" draggable="false" />}

        <h3 className="my-px mb-1.5 truncate text-[15px] font-semibold leading-[1.2] text-ink max-sm:text-lg">
            {/* The stretched link makes the whole card clickable */}
            <Link to={`/${note._id}`} className="after:absolute after:inset-0">{note.title}</Link>
        </h3>
        <p className={`mb-2.5 overflow-hidden text-xs leading-[1.45] text-muted max-sm:mb-3 max-sm:text-sm ${note.image ? "line-clamp-2" : "line-clamp-9 max-sm:line-clamp-4"}`}>{note.description}</p>

        <div className="mt-auto flex items-center gap-2 border-t border-line pt-2.5 text-[10px] text-faint max-sm:text-xs">
            {note.date}
            <span className="size-1.5 rounded-full bg-brand/40" />
            {note.time}
            {note.isPinned && (
                <span className="ml-auto text-brand" title="Pinned">
                    <Icon name="pin" size={14} />
                </span>
            )}
        </div>
    </article>
)

const NotesGrid = ({ notes, tab, search, ...actions }) => {
    const visible = useMemo(
        () => notes.filter(note => matches(note, tab, search)).sort(byPin),
        [notes, tab, search]
    )

    return (
        <div className="overflow-y-auto h-full grid grid-flow-row-dense grid-cols-1 content-start items-stretch gap-2.75 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 pt-1 -mt-1">
            {visible.map(note => <NoteCard key={`${note._id}-${note.updatedAt}`} note={note} {...actions} />)}
            {!visible.length && <div className="p-25 text-center text-faint">No notes found</div>}
        </div>
    )
}

export default NotesGrid