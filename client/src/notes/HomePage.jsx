import Icon from "../components/Icon"
import NoteForm from "./NoteForm"
import NotesGrid from "./NotesGrid"

const Stats = ({ notes }) => {
    const stats = [
        { label: "Total", icon: "file", count: notes.length },
        { label: "Images", icon: "image", count: notes.filter(note => note.type === "Image").length },
        { label: "Text", icon: "text", count: notes.filter(note => note.type === "Text").length },
        { label: "Pinned", icon: "pin", count: notes.filter(note => note.isPinned).length },
        { label: "Shared", icon: "share", count: notes.filter(note => note.shareToken).length }
    ]

    return (
        <div className="hidden w-full grid-cols-5 gap-3 sm:grid">
            {stats.map(({ label, icon, count }) => (
                <div key={label} className="flex h-16 min-w-0 items-center justify-between gap-2 rounded-2xl border border-line bg-card px-4">
                    <p className="min-w-0 truncate text-xs text-faint">
                        {label}
                        <b className="block text-xl leading-tight text-ink">{count}</b>
                    </p>
                    <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-soft text-brand xl:grid">
                        <Icon name={icon} size={17} />
                    </span>
                </div>
            ))}
        </div>
    )
}

const SearchBar = ({ search, setSearch, onClose }) => {
    const close = () => {
        setSearch("")
        onClose()
    }

    return (
        <div className="flex w-full items-center justify-center sm:h-16">
            <div className="flex h-12 w-full max-w-xl items-center gap-3 rounded-full border border-line bg-card pl-4 pr-1.5 text-faint transition focus-within:border-brand/60 focus-within:ring-4 focus-within:ring-brand/10">
                <Icon name="search" size={18} />
                <input autoFocus type="text" value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => event.key === "Escape" && close()} aria-label="Search notes" placeholder="Search notes..." className="w-full min-w-0 border-0 bg-transparent text-base text-ink outline-none placeholder:text-faint sm:text-sm" />
                <button type="button" onClick={close} aria-label="Close search" className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-brand">
                    <Icon name="x" size={16} />
                </button>
            </div>
        </div>
    )
}

const HomePage = ({ notes, tab, search, setSearch, searchOpen, onCloseSearch, onCreated, onDelete, onEdit, onShare }) => (
    <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
        <aside className="hidden h-max min-h-0 w-full self-start overflow-hidden rounded-[14px] border border-line bg-card/88 px-3.5 py-4 shadow-[0_7px_28px_rgba(79,103,139,0.08)] sm:block sm:rounded-[17px] sm:p-5 min-[851px]:sticky min-[851px]:top-22 min-[851px]:-mb-20 min-[851px]:max-h-[calc(100dvh-7rem)] min-[851px]:overflow-y-auto min-[851px]:w-auto">
            <NoteForm onCreated={onCreated} />
        </aside>

        <section className="min-w-0">
            <div className="sticky top-14 z-4 -mt-2 mb-0 flex pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-page before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5">
                {searchOpen
                    ? <SearchBar search={search} setSearch={setSearch} onClose={onCloseSearch} />
                    : <Stats notes={notes} />}
            </div>

            <NotesGrid notes={notes} tab={tab} search={search} onDelete={onDelete} onEdit={onEdit} onShare={onShare} />
        </section>
    </div>
)

export default HomePage