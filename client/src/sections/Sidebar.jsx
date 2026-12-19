import NoteForm from "./NoteForm";

const Sidebar = ({ note, onCreated, onUpdated, onCancel }) => {
    return (
        <aside className="hidden h-max min-h-0 w-full self-start overflow-hidden rounded-[14px] border border-[#e6eef5] bg-white/88 px-3.5 py-4 shadow-[0_7px_28px_rgba(79,103,139,0.08)] sm:block sm:rounded-[17px] sm:p-5 min-[851px]:sticky min-[851px]:top-22 min-[851px]:-mb-20 min-[851px]:max-h-[calc(100dvh-7rem)] min-[851px]:overflow-y-auto min-[851px]:w-auto">
            <NoteForm key={note?._id ?? "new"} note={note} onCreated={onCreated} onUpdated={onUpdated} onCancel={onCancel} />
        </aside>
    )
}

export default Sidebar