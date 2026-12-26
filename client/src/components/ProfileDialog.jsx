import { useEffect, useRef, useState } from "react"
import api from "../api"
import compressAvatar from "../utils/compressAvatar"
import Icon from "./Icon"
import Message from "./Message"

const label = "text-[13px] font-semibold text-ink";
const field = "h-11 w-full rounded-[10px] border border-line bg-field px-3 text-base text-ink outline-none transition placeholder:text-faint hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-sm";
const button = "flex h-11 items-center justify-center gap-2 rounded-[10px] border text-sm font-medium transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const plainButton = `${button} border-line bg-field text-muted hover:bg-ink/5`;
const softButton = `${button} border-soft-line bg-soft text-brand hover:bg-soft-hover`;

const ProfileForm = ({ user, onClose, onSaved }) => {

    const fileRef = useRef(null);
    const [name, setName] = useState(user.name);
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [removeImage, setRemoveImage] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState(""); // "save", "email" or "password"

    // Show the new photo if chosen, otherwise the current one
    const shownPhoto = preview || (user.avatarUrl && !removeImage ? user.avatarUrl : "");

    // Runs one action at a time and shows its error in the box
    const run = async (action, task) => {
        if (busy) return;
        setError("");
        setNotice("");
        setBusy(action);

        try {
            await task();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setBusy("");
        }
    }

    const pickPhoto = async file => {
        if (!file) return;
        setError("");

        try {
            const small = await compressAvatar(file);
            setNewImage(small);
            setPreview(URL.createObjectURL(small));
        } catch {
            setError("Could not read this image");
        }
    }

    // X button: undo a new photo first, otherwise remove the current one
    const clearPhoto = () => {
        if (newImage) {
            setNewImage(null);
            setPreview("");
        } else {
            setRemoveImage(true);
        }
    }

    const save = event => {
        event.preventDefault();

        run("save", async () => {
            const data = new FormData();
            data.append("name", name);
            if (newImage) data.append("image", newImage);
            if (removeImage) data.append("removeImage", "true");

            const res = await api.put("/api/auth/profile", data);
            onSaved(res.data.user);
            onClose();
        });
    }

    // Both links go to your current email, so only the owner of the inbox can change them
    const sendLink = kind => run(kind, async () => {
        if (kind === "email") await api.post("/api/auth/email-link");
        else await api.post("/api/auth/forgot-password", { email: user.email });

        setNotice(`Link sent to ${user.email}. Open it to change your ${kind}.`);
    });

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
                <button type="button" onClick={() => fileRef.current.click()} aria-label="Change photo" className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-dashed border-soft-line bg-soft text-brand transition hover:border-brand/50">
                    {shownPhoto ? <img src={shownPhoto} alt="Profile" className="size-full object-cover" draggable="false" /> : <Icon name="image" size={32} />}
                </button>

                {shownPhoto && (
                    <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-card text-brand shadow-md transition hover:bg-soft active:scale-95">
                        <Icon name="x" size={14} />
                    </button>
                )}
            </div>

            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { pickPhoto(e.target.files[0]); e.target.value = ""; }} className="hidden" />

            <button type="button" onClick={() => fileRef.current.click()} className="mx-auto -mt-2 text-sm font-medium text-brand hover:underline">
                {shownPhoto ? "Change photo" : "Choose photo"}
            </button>

            <div className="flex flex-col gap-1.5">
                <label className={label} htmlFor="profile-name">Name</label>
                <input id="profile-name" type="text" className={field} minLength={3} maxLength={20} value={name} onChange={event => setName(event.target.value)} required />
            </div>

            <button type="submit" disabled={Boolean(busy)} className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-linear-to-br from-[#4a0303] to-[#7e0707] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
                <Icon name="check" /> {busy === "save" ? "Saving..." : "Save"}
            </button>

            <div className="border-t border-line pt-4">
                <p className="mb-3 text-center text-xs text-faint">Changing your email or password needs a link sent to {user.email}.</p>

                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => sendLink("email")} disabled={Boolean(busy)} className={softButton}>
                        {busy === "email" ? "Sending..." : "Change email"}
                    </button>

                    <button type="button" onClick={() => sendLink("password")} disabled={Boolean(busy)} className={softButton}>
                        {busy === "password" ? "Sending..." : "Change password"}
                    </button>
                </div>
            </div>

            <button type="button" onClick={onClose} className={plainButton}>Close</button>
        </form>
    )
}

const ProfileDialog = ({ open, user, onClose, onSaved }) => {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={e => { if (e.target === ref.current) ref.current.close(); }}
            className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-16px)] max-w-100 overflow-y-auto rounded-2xl border border-soft-line bg-card p-5 text-ink shadow-[0_20px_60px_rgba(126,7,7,0.18)] backdrop:bg-[#111633]/40 backdrop:backdrop-blur-xs"
        >
            {open && user && <ProfileForm user={user} onClose={onClose} onSaved={onSaved} />}
        </dialog>
    )
}

export default ProfileDialog