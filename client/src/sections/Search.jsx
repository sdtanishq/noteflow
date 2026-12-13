import Icon from "../components/Icon"

const Search = ({ search, setSearch }) => {
    return (
        <div className="flex basis-full rounded-[14px] sm:gap-2.75 sm:border sm:border-[#e8eff6] sm:bg-white/90 sm:p-2 sm:shadow-[0_3px_15px_rgba(83,106,141,0.04)] xl:basis-0 xl:grow">

            <div className="flex h-11 w-full min-w-0 flex-1 items-center gap-2.5 rounded-[10px] border border-[#d9e4ed] bg-white px-3 text-[#7a89a4] shadow-[0_1px_4px_rgba(61,79,110,0.03)] transition hover:border-[#c3d2e0] focus-within:border-[#7e0707] focus-within:text-[#7e0707] focus-within:ring-4 focus-within:ring-[#7e0707]/10 sm:h-15 sm:gap-3.5 sm:px-4">
                <Icon name="search" />

                <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="w-full border-0 bg-transparent text-base text-[#222c48] outline-none placeholder:text-[#9aa6bb] sm:text-[13px]" placeholder="Search notes..." />
            </div>

        </div>
    )
}

export default Search