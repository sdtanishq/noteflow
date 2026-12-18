import { useLocation } from "react-router-dom";
import Icon from "../components/Icon";

const Header = ({ tab, setTab, user, onLogout, onCreate }) => {

    const { pathname } = useLocation();
    const isHome = pathname === "/";

    const name = user?.name || "";
    const initials = name.split(" ").filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join("");

    return (
        <header className="sticky top-0 z-5 flex h-14 items-center justify-between border-b border-[#e4edf5] bg-white px-4 shadow-[0_2px_12px_rgba(82,101,137,0.06)] sm:h-17.5 sm:justify-start sm:bg-white/83 sm:px-7 sm:backdrop-blur-2xl">

            {/* Logo and name */}
            <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3.25 md:w-83.75">
                <div className="size-8 shrink-0 sm:size-9.5">
                    <img className="size-full object-contain object-left" src="/noteflow.png" alt="noteflow-logo" draggable="false" />
                </div>
                <strong className="font-brand text-xl font-semibold tracking-wide text-[#7e0707] md:text-[25px]">
                    noteflow
                </strong>
            </div>

            {/* Navigation */}
            {isHome && (
                <nav className="fixed inset-x-0 bottom-0 z-50 flex h-14 justify-center gap-3 border-t border-[#e4edf5] bg-white/83 shadow-[0_-4px_20px_rgba(82,101,137,0.12)] backdrop-blur-2xl sm:static sm:ml-auto sm:h-full sm:justify-start sm:border-t-0 sm:bg-transparent sm:shadow-none sm:backdrop-blur-none md:ml-0">
                    {["All Notes", "Image Notes", "Text Notes"].map(item => (
                        <button key={item} type="button" onClick={() => setTab(item)} className={`relative h-full border-0 bg-transparent px-2 text-xs sm:px-3.5 sm:text-[15px] cursor-pointer ${tab === item ? "text-[#7e0707] after:absolute after:bottom-1.5 after:left-3 after:right-3 after:h-0.75 after:rounded-[3px] after:bg-[#7e0707]" : "text-[#586482]"}`}>
                            {item}
                        </button>
                    ))}
                </nav>
            )}

            {/* Toggle and profile */}
            <div className={`flex items-center gap-3 text-[13px] ${isHome ? "md:ml-auto" : "ml-auto"}`}>
                <button type="button" onClick={onCreate} aria-label="Create note" className="text-slate-500 transition-colors hover:text-slate-700 sm:hidden cursor-pointer">
                    <Icon name="plusCircle" />
                </button>

                <button type="button" aria-label="Toggle dark mode" className="text-slate-500 transition-colors hover:text-slate-700 cursor-pointer">
                    <Icon name="moon" />
                </button>

                <button type="button" onClick={onLogout} aria-label="Log out" className="flex items-center gap-2.5 sm:rounded-lg sm:bg-[#fff3f3] sm:px-3 sm:py-2 sm:shadow-sm sm:transition-colors sm:hover:bg-[#fde5e5] cursor-pointer">

                    <div className="grid size-7 shrink-0 place-items-center rounded-full bg-[#7e0707] text-[11px] font-semibold leading-none text-white">
                        {initials}
                    </div>

                    <div className="hidden items-center gap-1 sm:flex">
                        <span className="font-medium text-sm tracking-wide">
                            {name}
                        </span>
                    </div>

                </button>
            </div>
        </header>
    )
}

export default Header