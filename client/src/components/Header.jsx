import { useState } from "react"
import { useLocation } from "react-router-dom"
import Icon from "./Icon"
import ProfileDrawer, { Avatar } from "./ProfileDrawer"

const tabStyle = "cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors max-sm:flex-auto max-sm:px-3 sm:text-sm"
const activeTab = "bg-soft text-brand font-semibold ring-1 ring-inset ring-soft-line"
const idleTab = "text-muted hover:bg-soft hover:text-brand"
const round = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-card text-muted shadow-sm transition-colors hover:border-soft-line hover:bg-soft hover:text-brand max-sm:size-9 max-sm:shadow-none"

const ThemeButton = () => {
    const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

    const toggle = () => {
        const isDark = document.documentElement.classList.toggle("dark")
        localStorage.setItem("theme", isDark ? "dark" : "light")
        setDark(isDark)
    }

    return (
        <button type="button" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className={round}>
            <Icon name={dark ? "sun" : "moon"} />
        </button>
    )
}

const Header = ({ notes = [], tab, setTab, user, onLogout, onCreate, onProfile, onDelete, onSearch }) => {
    const isHome = useLocation().pathname === "/"
    const [menuOpen, setMenuOpen] = useState(false)

    // An open tab stays visible even after its last note is unpinned or unshared
    const tabs = ["All Notes", "Image Notes", "Text Notes"]
    if (tab === "Pinned" || notes.some(note => note.isPinned)) tabs.push("Pinned")
    if (tab === "Shared" || notes.some(note => note.shareToken)) tabs.push("Shared")

    return (
        <header className="sticky top-0 z-5 flex h-14 items-center justify-between gap-2 border-b border-line bg-page px-4 shadow-[0_2px_12px_rgba(82,101,137,0.06)] sm:h-17.5 sm:bg-page/83 sm:px-7 sm:backdrop-blur-2xl md:grid md:grid-cols-[1fr_minmax(0,auto)_1fr]">
            <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3">
                <img className="size-8 object-contain sm:size-9.5 dark:brightness-175" src="/noteflow.png" alt="noteflow-logo" draggable="false" />
                <strong className="font-brand text-xl font-semibold tracking-wide text-brand md:text-[25px]">noteflow</strong>
            </div>

            {isHome && (
                <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-1 overflow-x-auto border-t border-line bg-page/83 p-2 backdrop-blur-2xl sm:static sm:min-w-0 sm:rounded-full sm:border sm:bg-card sm:p-1 sm:backdrop-blur-none">
                    {tabs.map(item => (
                        <button key={item} type="button" onClick={() => setTab(item)} className={`${tabStyle} ${tab === item ? activeTab : idleTab}`}>
                            {item}
                        </button>
                    ))}
                </nav>
            )}

            <div className="flex items-center gap-1.5 sm:gap-3 md:col-start-3 md:justify-self-end">
                <button type="button" onClick={onCreate} aria-label="Create note" className={`${round} sm:hidden`}>
                    <Icon name="plusCircle" />
                </button>
                {isHome && (
                    <button type="button" onClick={onSearch} aria-label="Search notes" className={round}>
                        <Icon name="search" />
                    </button>
                )}
                <ThemeButton />

                <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open profile menu" className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-3 rounded-full border border-line bg-card shadow-sm transition-colors hover:bg-field max-sm:h-9 max-sm:min-w-9 xl:justify-start xl:pl-1 xl:pr-3">
                    <Avatar user={user} className="size-8 text-xs sm:size-9" />
                    <span className="hidden whitespace-nowrap text-sm font-semibold text-ink xl:block">{user?.name}</span>
                </button>
            </div>

            <ProfileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} user={user} onProfile={onProfile} onLogout={onLogout} onDelete={onDelete} />
        </header>
    )
}

export default Header