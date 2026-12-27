import Icon from "../components/Icon"
import NoteForm from "./NoteForm"
import NotesGrid from "./NotesGrid"

const Stats = ({ notes }) => {
    const countType = type => notes.filter(note => note.type === type).length
    const stats = [
        { label: "Total Notes", icon: "file", count: notes.length },
        { label: "Image Notes", icon: "image", count: countType("Image") },
        { label: "Text Notes", icon: "text", count: countType("Text") }
    ]

    return (
        <div className="hidden basis-full grid-cols-1 gap-2.5 rounded-[14px] border border-line bg-card/90 p-2 shadow-[0_3px_15px_rgba(83,106,141,0.04)] sm:grid sm:grid-cols-3 sm:gap-3 xl:basis-0 xl:grow-[1.38]">
            {stats.map(({ label, icon, count }) => (
                <div key={label} className="flex min-h-15 items-center gap-3.25 rounded-[11px] border border-soft-line bg-soft p-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(126,7,7,0.10)]">
                    <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-tint text-brand">
                        <Icon name={icon} />
                    </span>
                    <p className="m-0 text-[13px] font-medium leading-tight text-muted">
                        {label}
                        <b className="mt-0.5 block text-xl font-bold text-ink">{count}</b>
                    </p>
                </div>
            ))}
        </div>
    )
}

const SearchBar = ({ search, setSearch }) => (
    <div className="flex basis-full rounded-[14px] sm:gap-2.75 sm:border sm:border-line sm:bg-card/90 sm:p-2 sm:shadow-[0_3px_15px_rgba(83,106,141,0.04)] xl:basis-0 xl:grow">
        <div className="flex h-11 w-full min-w-0 flex-1 items-center gap-2.5 rounded-[10px] border border-line bg-field px-3 text-muted shadow-[0_1px_4px_rgba(61,79,110,0.03)] transition hover:border-muted/40 focus-within:border-brand focus-within:text-brand focus-within:ring-4 focus-within:ring-brand/10 sm:h-15 sm:gap-3.5 sm:px-4">
            <Icon name="search" />
            <input type="text" value={search} onChange={event => setSearch(event.target.value)} className="w-full border-0 bg-transparent text-base text-ink outline-none placeholder:text-faint sm:text-[13px]" placeholder="Search notes..." />
        </div>
    </div>
)

const HomePage = ({ notes, tab, search, setSearch, onCreated, onDelete, onEdit, onShare }) => (
    <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
        <aside className="hidden h-max min-h-0 w-full self-start overflow-hidden rounded-[14px] border border-line bg-card/88 px-3.5 py-4 shadow-[0_7px_28px_rgba(79,103,139,0.08)] sm:block sm:rounded-[17px] sm:p-5 min-[851px]:sticky min-[851px]:top-22 min-[851px]:-mb-20 min-[851px]:max-h-[calc(100dvh-7rem)] min-[851px]:overflow-y-auto min-[851px]:w-auto">
            <NoteForm onCreated={onCreated} />
        </aside>

        <section className="min-w-0">
            <div className="sticky top-14 z-4 -mt-2 mb-0 flex flex-wrap gap-3.25 pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-page before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5 xl:flex-nowrap">
                <Stats notes={notes} />
                <SearchBar search={search} setSearch={setSearch} />
            </div>

            <NotesGrid notes={notes} tab={tab} search={search} onDelete={onDelete} onEdit={onEdit} onShare={onShare} />
        </section>
    </div>
)

export default HomePage