import { useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "../components/Icon";

const Header = ({ tab, setTab, user, onLogout, onCreate }) => {

    const isHome = useLocation().pathname === "/";
    const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

    const name = user?.name || "";
    const initials = name.split(" ").filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join("");

    const toggleTheme = () => {
        const isDark = document.documentElement.classList.toggle("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        setDark(isDark);
    };

    return (
        <header className="sticky top-0 z-5 flex h-14 items-center justify-between border-b border-line bg-page px-4 shadow-[0_2px_12px_rgba(82,101,137,0.06)] sm:h-17.5 sm:justify-start sm:bg-page/83 sm:px-7 sm:backdrop-blur-2xl">

            {/* Logo and name */}
            <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3.25 md:w-83.75">
                <div className="size-8 shrink-0 sm:size-9.5">
                    <img className="size-full object-contain object-left dark:brightness-175" src="/noteflow.png" alt="noteflow-logo" draggable="false" />
                </div>
                <strong className="font-brand text-xl font-semibold tracking-wide text-brand md:text-[25px]">
                    noteflow
                </strong>
            </div>

            {/* Navigation */}
            {isHome && (
                <nav className="fixed inset-x-0 bottom-0 z-50 flex h-14 justify-center gap-3 border-t border-line bg-page/83 shadow-[0_-4px_20px_rgba(82,101,137,0.12)] backdrop-blur-2xl sm:static sm:ml-auto sm:h-full sm:justify-start sm:border-t-0 sm:bg-transparent sm:shadow-none sm:backdrop-blur-none md:ml-0">
                    {["All Notes", "Image Notes", "Text Notes"].map(item => (
                        <button key={item} type="button" onClick={() => setTab(item)} className={`relative h-full border-0 bg-transparent px-2 text-xs sm:px-3.5 sm:text-[15px] cursor-pointer ${tab === item ? "text-brand after:absolute after:bottom-1.5 after:left-3 after:right-3 after:h-0.75 after:rounded-[3px] after:bg-brand" : "text-muted"}`}>
                            {item}
                        </button>
                    ))}
                </nav>
            )}

            {/* Toggle and profile */}
            <div className={`flex items-center gap-3 text-[13px] ${isHome ? "md:ml-auto" : "ml-auto"}`}>
                <button type="button" onClick={onCreate} aria-label="Create note" className="text-muted transition-colors hover:text-ink sm:hidden cursor-pointer">
                    <Icon name="plusCircle" />
                </button>

                <button type="button" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="text-muted transition-colors hover:text-ink cursor-pointer">
                    <Icon name={dark ? "sun" : "moon"} />
                </button>

                <button type="button" onClick={onLogout} aria-label="Log out" className="flex items-center gap-2.5 sm:rounded-lg sm:bg-soft sm:px-3 sm:py-2 sm:shadow-sm sm:transition-colors sm:hover:bg-soft-hover cursor-pointer">
                    {user?.avatarUrl
                        ? <img src={user.avatarUrl} alt="" className="size-7 shrink-0 rounded-full object-cover" draggable="false" />
                        : <div className="grid size-7 shrink-0 place-items-center rounded-full bg-[#7e0707] text-[11px] font-semibold leading-none text-white">{initials}</div>}

                    <span className="hidden text-sm font-medium tracking-wide text-ink sm:block">{name}</span>
                </button>
            </div>
        </header>
    )
}

export default Header