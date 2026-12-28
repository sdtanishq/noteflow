import { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import Icon from "./Icon"

const row = "flex w-full items-center gap-3 px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-soft"

export const Avatar = ({ user, className }) => {
    if (user?.avatarUrl) {
        return <img src={user.avatarUrl} alt="" className={`shrink-0 rounded-full object-cover ${className}`} draggable="false" />
    }

    const initials = (user?.name || "").split(" ").filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join("")

    return <span className={`grid shrink-0 place-items-center rounded-full bg-[#7e0707] font-semibold text-white ${className}`}>{initials}</span>
}

const MenuRow = ({ icon, label, onClick }) => (
    <button type="button" onClick={onClick} className={row}>
        <span className="grid size-9 place-items-center rounded-lg bg-soft text-brand">
            <Icon name={icon} size={18} />
        </span>
        <span className="flex-1">{label}</span>
        <span className="rotate-180 text-faint">
            <Icon name="back" size={16} />
        </span>
    </button>
)

const ProfileDrawer = ({ open, onClose, user, onProfile, onLogout, onDelete }) => {
    const ref = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (open) ref.current.showModal()
        else ref.current.close()
    }, [open])

    const choose = action => {
        ref.current.close()
        action()
    }

    const closeOnBackdropClick = event => {
        if (event.target === ref.current) ref.current.close()
    }

    return (
        // The inline style turns off the popup animation used by other dialogs
        <dialog ref={ref} onClose={onClose} onClick={closeOnBackdropClick} style={{ animation: "none" }} className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-card/85 p-0 text-ink backdrop-blur-xl sm:w-80 sm:border-l sm:border-line translate-x-full open:translate-x-0 starting:open:translate-x-full backdrop:bg-[#111633]/30 backdrop:backdrop-blur-sm backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0 motion-safe:transition-[translate,overlay,display] motion-safe:transition-discrete motion-safe:duration-250 motion-safe:backdrop:transition-[opacity,overlay,display] motion-safe:backdrop:transition-discrete motion-safe:backdrop:duration-250">
            <div className="flex h-full flex-col p-5">
                <button type="button" onClick={() => ref.current.close()} aria-label="Close menu" className="grid size-10 shrink-0 place-items-center self-end rounded-full text-muted transition-colors hover:bg-soft">
                    <Icon name="x" size={20} />
                </button>

                <div className="flex flex-col items-center pb-7 pt-2 text-center">
                    <Avatar user={user} className="size-24 text-2xl ring-4 ring-soft" />
                    <p className="mt-4 w-full truncate text-lg font-semibold">{user?.name}</p>
                    <p className="w-full truncate text-sm text-faint">{user?.email}</p>
                </div>

                <nav className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                    <MenuRow icon="edit" label="Update Profile" onClick={() => choose(onProfile)} />
                    <MenuRow icon="file" label="About Us" onClick={() => choose(() => navigate("/about"))} />
                    <MenuRow icon="link" label="Contact Us" onClick={() => choose(() => navigate("/contact"))} />
                    <MenuRow icon="logout" label="Log out" onClick={() => choose(onLogout)} />
                </nav>

                <button type="button" onClick={() => choose(onDelete)} className="mt-auto flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-soft-line text-sm font-medium text-brand transition-colors hover:bg-soft">
                    <Icon name="trash" size={18} /> Delete Account
                </button>
            </div>
        </dialog>
    )
}

export default ProfileDrawer