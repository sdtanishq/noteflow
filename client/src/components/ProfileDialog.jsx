import { useRef, useState } from "react"
import api, { errorText } from "../api"
import compressAvatar from "../compressAvatar"
import useMessage from "./useMessage"
import Icon from "./Icon"
import Message from "./Message"
import Modal from "./Modal"

const button = "flex h-12 items-center justify-center gap-2 rounded-full border text-sm font-semibold transition disabled:opacity-50"
const field = "h-12 w-full rounded-xl border border-ink/10 bg-card px-4 text-base text-ink outline-none transition hover:border-ink/20 focus:border-brand/60 focus:ring-4 focus:ring-brand/10 sm:text-sm"

const ProfileForm = ({ user, onClose, onSaved }) => {
    const fileRef = useRef(null)
    const [name, setName] = useState(user.name)
    const [newImage, setNewImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [removeImage, setRemoveImage] = useState(false)
    const [error, setError] = useMessage()
    const [notice, setNotice] = useMessage()
    const [busy, setBusy] = useState("") // "save", "email" or "password"

    const shownPhoto = preview || (user.avatarUrl && !removeImage ? user.avatarUrl : "")
    const openPicker = () => fileRef.current.click()

    const run = async (action, task) => {
        if (busy) return
        setError("")
        setNotice("")
        setBusy(action)

        try {
            await task()
        } catch (err) {
            setError(errorText(err))
        } finally {
            setBusy("")
        }
    }

    const pickPhoto = async event => {
        const file = event.target.files[0]
        // Lets the same file be picked again
        event.target.value = ""
        if (!file) return
        setError("")

        try {
            const small = await compressAvatar(file)
            setNewImage(small)
            setPreview(URL.createObjectURL(small))
        } catch {
            setError("Could not read this image")
        }
    }

    // Undoes a newly picked photo first, otherwise removes the saved one
    const clearPhoto = () => {
        if (!newImage) return setRemoveImage(true)
        setNewImage(null)
        setPreview("")
    }

    const save = event => {
        event.preventDefault()
        run("save", async () => {
            const data = new FormData()
            data.append("name", name)
            if (newImage) data.append("image", newImage)
            if (removeImage) data.append("removeImage", "true")

            const res = await api.put("/api/auth/profile", data)
            onSaved(res.data.user)
            onClose()
        })
    }

    // Links go to your current email, so only the inbox owner can change these
    const sendLink = kind => run(kind, async () => {
        if (kind === "email") await api.post("/api/auth/email-link")
        else await api.post("/api/auth/forgot-password", { email: user.email })

        setNotice(`Link sent to ${user.email}. Open it to change your ${kind}.`)
    })

    const linkRow = (kind, icon, text) => (
        <button type="button" onClick={() => sendLink(kind)} disabled={Boolean(busy)} className="flex w-full items-center gap-3 p-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-soft disabled:opacity-50">
            <span className="grid size-9 place-items-center rounded-lg bg-soft text-brand">
                <Icon name={icon} size={17} />
            </span>
            <span className="flex-1">{busy === kind ? "Sending..." : text}</span>
            <span className="rotate-180 text-faint"><Icon name="back" size={16} /></span>
        </button>
    )

    return (
        <form className="flex flex-col gap-4" onSubmit={save} onInput={() => setError("")}>
            <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-brand">
                    <Icon name="edit" size={22} />
                </span>
                <div>
                    <h2 className="text-lg font-semibold text-ink">Update Profile</h2>
                    <p className="text-xs text-faint">Change your photo and name.</p>
                </div>
            </div>

            <Message error={error} notice={notice} />

            <div className="relative mx-auto size-24">
                <button type="button" onClick={openPicker} aria-label="Change photo" className="grid size-full place-items-center overflow-hidden rounded-full bg-soft text-brand ring-4 ring-soft">
                    {shownPhoto
                        ? <img src={shownPhoto} alt="Profile" className="size-full object-cover" draggable="false" />
                        : <Icon name="image" size={32} />}
                </button>

                {shownPhoto && (
                    <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-black/60 text-white">
                        <Icon name="x" size={14} />
                    </button>
                )}
            </div>

            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickPhoto} className="hidden" />

            <button type="button" onClick={openPicker} className="mx-auto -mt-1 text-sm font-semibold text-brand hover:underline">
                {shownPhoto ? "Change photo" : "Choose photo"}
            </button>

            <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-ink">Name</span>
                <input type="text" className={field} minLength={3} maxLength={20} value={name} onChange={event => setName(event.target.value)} required />
            </label>

            <div>
                <div className="divide-y divide-line overflow-hidden rounded-xl border border-ink/10">
                    {linkRow("email", "link", "Change email")}
                    {linkRow("password", "check", "Change password")}
                </div>
                <p className="mt-2 text-center text-xs text-faint">We'll send a link to {user.email}.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
                <button type="button" onClick={onClose} className={`${button} border-line bg-field text-muted hover:bg-ink/5`}>
                    <Icon name="x" size={18} /> Close
                </button>
                <button type="submit" disabled={Boolean(busy)} className={`${button} border-[#7e0707] bg-linear-to-br from-[#4a0303] to-[#7e0707] bg-origin-border text-white hover:opacity-90`}>
                    <Icon name="check" size={18} /> {busy === "save" ? "Saving..." : "Save"}
                </button>
            </div>
        </form>
    )
}

const ProfileDialog = ({ open, user, onClose, onSaved }) => (
    <Modal open={open} onClose={onClose} className="w-[calc(100%-16px)] max-w-96 p-4">
        {user && <ProfileForm user={user} onClose={onClose} onSaved={onSaved} />}
    </Modal>
)

export default ProfileDialog