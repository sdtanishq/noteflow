import { useRef, useState } from "react"
import api, { errorText } from "../api"
import compressAvatar from "../compressAvatar"
import useMessage from "./useMessage"
import Icon from "./Icon"
import Message from "./Message"
import Modal from "./Modal"

const button = "flex h-11 items-center justify-center gap-2 rounded-[10px] text-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
const softButton = `${button} border border-soft-line bg-soft font-medium text-brand hover:bg-soft-hover`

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

    const linkButton = (kind, text) => (
        <button type="button" onClick={() => sendLink(kind)} disabled={Boolean(busy)} className={softButton}>
            {busy === kind ? "Sending..." : text}
        </button>
    )

    return (
        <form className="flex flex-col gap-4" onSubmit={save} onInput={() => setError("")}>
            <div className="flex gap-3.75">
                <div className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#4a0303,#7e0707)] text-white">
                    <Icon name="edit" size={20} />
                </div>
                <div>
                    <h2 className="my-1 text-[19px] text-ink">Update Profile</h2>
                    <p className="m-0 text-[13px] leading-[1.4] text-muted">Change your photo and name here.</p>
                </div>
            </div>

            <Message error={error} notice={notice} />

            <div className="relative mx-auto size-24">
                <button type="button" onClick={openPicker} aria-label="Change photo" className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-dashed border-soft-line bg-soft text-brand transition hover:border-brand/50">
                    {shownPhoto
                        ? <img src={shownPhoto} alt="Profile" className="size-full object-cover" draggable="false" />
                        : <Icon name="image" size={32} />}
                </button>

                {shownPhoto && (
                    <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-card text-brand shadow-md transition hover:bg-soft active:scale-95">
                        <Icon name="x" size={14} />
                    </button>
                )}
            </div>

            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickPhoto} className="hidden" />

            <button type="button" onClick={openPicker} className="mx-auto -mt-2 text-sm font-medium text-brand hover:underline">
                {shownPhoto ? "Change photo" : "Choose photo"}
            </button>

            <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-ink" htmlFor="profile-name">Name</label>
                <input id="profile-name" type="text" className="h-11 w-full rounded-[10px] border border-line bg-field px-3 text-base text-ink outline-none transition placeholder:text-faint hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-sm" minLength={3} maxLength={20} value={name} onChange={event => setName(event.target.value)} required />
            </div>

            <button type="submit" disabled={Boolean(busy)} className={`${button} bg-linear-to-br from-[#4a0303] to-[#7e0707] font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] hover:opacity-90`}>
                <Icon name="check" /> {busy === "save" ? "Saving..." : "Save"}
            </button>

            <div className="border-t border-line pt-4">
                <p className="mb-3 text-center text-xs text-faint">Changing your email or password needs a link sent to {user.email}.</p>
                <div className="grid grid-cols-2 gap-3">
                    {linkButton("email", "Change email")}
                    {linkButton("password", "Change password")}
                </div>
            </div>

            <button type="button" onClick={onClose} className={`${button} border border-line bg-field font-medium text-muted hover:bg-ink/5`}>Close</button>
        </form>
    )
}

const ProfileDialog = ({ open, user, onClose, onSaved }) => (
    <Modal open={open} onClose={onClose} className="w-[calc(100%-16px)] max-w-100 p-5">
        {user && <ProfileForm user={user} onClose={onClose} onSaved={onSaved} />}
    </Modal>
)

export default ProfileDialog