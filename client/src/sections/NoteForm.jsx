import { useId, useState } from "react"
import api from "../api"
import Icon from "../components/Icon"

const NoteForm = ({ note, onCreated, onUpdated, onCancel }) => {

    const uid = useId();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [removeImage, setRemoveImage] = useState(false);

    // Show the new image if chosen, otherwise the note's current image
    const shownImage = preview || (note?.image && !removeImage ? note.image : "");

    const pickImage = file => {
        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Only JPG, PNG or WebP images are allowed");
        if (file.size > 10 * 1024 * 1024) return setError("Image must be under 10MB");

        setError("");
        setNewImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const clearImage = () => {
        if (newImage) {
            setNewImage(null);
            setPreview("");
        } else {
            setRemoveImage(true);
        }
    };

    const resetImage = () => {
        setNewImage(null);
        setPreview("");
        setRemoveImage(false);
    };

    const handleSubmit = async event => {
        event.preventDefault();
        if (saving) return;

        const form = event.currentTarget;
        const data = new FormData(form);

        if (newImage) data.set("image", newImage);
        if (note && removeImage) data.append("removeImage", "true");

        setError("");
        setSaving(true);

        try {
            if (note) {
                const res = await api.put(`/api/notes/${note._id}`, data);
                onUpdated(res.data.note);
            } else {
                const res = await api.post("/api/notes", data);
                onCreated(res.data.note);
                form.reset();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Could not save note");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="flex flex-col gap-4 sm:gap-5" onSubmit={handleSubmit} onReset={resetImage}>
            <div className="flex gap-3.75">
                <div className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#4a0303,#7e0707)] text-white">
                    <Icon name={note ? "edit" : "plus"} size={note ? 20 : 24} />
                </div>

                <div>
                    <h2 className="my-1 text-[19px]">
                        {note ? "Edit Note" : "Create Note"}
                    </h2>
                    <p className="m-0 text-[13px] leading-[1.4] text-[#687796]">
                        {note ? <>Change anything you like,<br />then save your note.</> : <>Let your ideas flow.<br />We'll help them take shape.</>}
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800" htmlFor={`${uid}-title`}>
                    Title
                </label>
                <input type="text" name="title" id={`${uid}-title`} defaultValue={note?.title} maxLength={100} placeholder="e.g. a title even ai can't beat" className="h-11 w-full rounded-[10px] border border-[#d8e3ed] bg-white px-3 text-base text-[#1c2544] outline-none transition placeholder:text-[#9aa6bb] hover:border-[#c3d2e0] focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:text-sm" required />
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800" htmlFor={`${uid}-description`}>
                    Description
                </label>
                <div className="relative">
                    <textarea name="description" id={`${uid}-description`} defaultValue={note?.description} maxLength={3000} placeholder="e.g. don't press that sparkle... unless you want magic." className="block h-24 w-full resize-none pb-8 pt-2.5 rounded-[10px] border border-[#d8e3ed] bg-white px-3 text-base text-[#1c2544] outline-none transition placeholder:text-[#9aa6bb] hover:border-[#c3d2e0] focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:h-32 sm:text-sm" />

                    <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] leading-none text-[#8793a8]"></span>
                </div>

                <button type="button" className="mt-1 flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#f0d4d4] bg-[#fbf1f1] text-sm font-semibold text-[#7e0707] transition hover:bg-[#f7e3e3] active:scale-[0.98]">
                    <Icon name="spark" /> Enhance with AI
                </button>
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-slate-800">
                    {note ? "Image" : "Add Image"}{" "}
                    <em className="font-normal not-italic text-[#8491a9]">(optional)</em>
                </span>

                <input
                    type="file"
                    id={`${uid}-image`}
                    accept="image/png,image/jpeg,image/webp"
                    onChange={e => { pickImage(e.target.files[0]); e.target.value = ""; }}
                    className="peer sr-only"
                />

                {shownImage ? (
                    <div className="relative h-28 overflow-hidden rounded-[10px] border border-[#e6eef5] bg-[#fbfdff] sm:h-36">
                        <img src={shownImage} alt="Image preview" className="size-full object-cover" draggable="false" />

                        <button type="button" onClick={clearImage} aria-label="Remove image" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-[#7e0707] shadow-md transition hover:bg-white active:scale-95">
                            <Icon name="x" size={16} />
                        </button>
                    </div>
                ) : (
                    <label
                        htmlFor={`${uid}-image`}
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => { e.preventDefault(); pickImage(e.dataTransfer.files[0]); }}
                        className="peer-focus-visible:ring-4 peer-focus-visible:ring-[#7e0707]/10 flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[10px] border border-dashed border-[#c7d7e4] bg-[#fbfdff] text-center text-[13px] leading-normal text-[#586482] transition hover:border-[#7e0707]/50 hover:bg-[#fdf7f7] max-sm:px-3 sm:h-36"
                    >
                        <Icon name="image" size={30} />
                        <span className="max-sm:hidden">Drag & drop an image here<br />or click to browse</span>
                        <span className="sm:hidden">Tap to choose an image</span>
                        <small className="text-[11px] text-[#8491a9]">JPG, PNG, WebP (Max 10MB)</small>
                    </label>
                )}
            </div>

            {error && <p role="alert" className="-mb-2 text-sm text-red-700">{error}</p>}

            <div className="grid grid-cols-2 gap-3 border-t border-[#eef3f8] pt-4 sm:pt-5">
                <button type="reset" onClick={onCancel} className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#d8e3ed] bg-white text-sm font-medium text-[#465575] transition hover:border-[#cbd5e1] hover:bg-[#f8fafc] active:scale-[0.98]">
                    <Icon name="x" /> Cancel
                </button>

                <button type="submit" disabled={saving} className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-linear-to-br from-[#4a0303] to-[#7e0707] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] transition hover:opacity-90 hover:shadow-[0_6px_16px_rgba(126,7,7,0.35)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
                    <Icon name="check" /> {saving ? "Saving..." : note ? "Save Changes" : "Save Note"}
                </button>
            </div>
        </form>
    )
}

export default NoteForm