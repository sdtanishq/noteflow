import { useMemo } from "react"
import NotePreview from "./NotePreview";

// Pinned notes first, oldest pin on top. The rest keep their order.
const byPin = (a, b) => (b.isPinned - a.isPinned) || (a.isPinned ? new Date(a.pinnedAt) - new Date(b.pinnedAt) : 0);

const NotesGrid = ({ tab, search, notes, onDelete, onEdit, onShare }) => {

    const filtered = useMemo(() => (
        [...notes].sort(byPin).filter(note => {
            const matchesTab = tab === "All Notes" || note.type === tab.replace(" Notes", "");

            const matchesSearch = `${note.title} ${note.description}`.toLowerCase().includes(search.toLowerCase());

            return matchesTab && matchesSearch;
        })
    ), [notes, search, tab]);

    return (
        <div className="overflow-y-auto h-full grid grid-flow-row-dense grid-cols-1 content-start items-stretch gap-2.75 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 pt-1 -mt-1">
            {filtered.map(note => (
                <NotePreview key={note._id} note={note} onDelete={onDelete} onEdit={onEdit} onShare={onShare} />
            ))}

            {!filtered.length && (
                <div className="p-25 text-center text-[#8793a7]">
                    No notes found
                </div>
            )}
        </div>
    )
}

export default NotesGrid