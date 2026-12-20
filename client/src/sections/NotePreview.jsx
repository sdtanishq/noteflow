import { Link } from "react-router-dom";
import Icon from "../components/Icon";

const iconButton = "relative z-10 grid h-6.75 w-6.75 place-items-center rounded-[7px] border border-line bg-field p-0 text-muted transition duration-200 hover:-translate-y-0.5 hover:border-soft-line hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const NotePreview = ({ note, onDelete, onEdit, onShare }) => {
    return (
        <article className="relative isolate flex h-71.25 cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-card/90 p-3.25 shadow-[0_3px_13px_rgba(83,106,141,0.055)] transition duration-200 hover:-translate-y-0.5 hover:border-soft-line hover:shadow-[0_9px_24px_rgba(126,7,7,0.10)] has-[h3>a:focus-visible]:outline-2 has-[h3>a:focus-visible]:outline-offset-2 has-[h3>a:focus-visible]:outline-brand">

            <div className="mb-2.25 flex min-h-7 items-start justify-between gap-1.75">
                {/* Note Type */}
                <div className="inline-flex self-start items-center gap-1.5 rounded-full border border-soft-line bg-soft px-2.25 py-1.5 text-[10px] font-semibold whitespace-nowrap text-brand">
                    <Icon name={note.type === "Image" ? "image" : "text"} size={13} />
                    {note.type} Note
                </div>

                {/* Action Buttons */}
                <div className="flex gap-1">
                    <button type="button" onClick={() => onEdit(note)} className={iconButton} title="Edit note" aria-label={`Edit ${note.title}`}>
                        <Icon name="edit" size={15} />
                    </button>

                    <button type="button" onClick={() => onShare(note)} className={iconButton} title="Share note" aria-label={`Share ${note.title}`}>
                        <Icon name="share" size={15} />
                    </button>

                    <button type="button" onClick={() => onDelete(note._id)} className={iconButton} title="Delete note" aria-label={`Delete ${note.title}`}>
                        <Icon name="trash" size={15} />
                    </button>
                </div>
            </div>

            {/* Image Preview */}
            {note.image && (
                <img src={note.image} alt="" className="mb-2 -mt-px h-29.5 w-full rounded-lg object-cover" draggable="false" />
            )}

            <h3 className="my-px mb-1.5 truncate text-[15px] font-semibold leading-[1.2] text-ink">
                <Link to={`/${note._id}`} className="after:absolute after:inset-0">
                    {note.title}
                </Link>
            </h3>
            <p className={`mb-2.5 overflow-hidden text-xs leading-[1.45] text-muted ${note.image ? "line-clamp-2" : "line-clamp-9"}`}>{note.description}</p>

            {/* Footer Info */}
            <div className="mt-auto flex items-center gap-2 border-t border-line pt-2.5 text-[10px] text-faint">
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
}

export default NotePreview