import { useEffect, useId, useRef, useState } from "react"
import api from "../api"
import Icon from "../components/Icon"
import Message from "../components/Message"

const label = "text-[13px] font-semibold text-ink";
const field = "w-full rounded-[10px] border border-line bg-field px-3 text-base text-ink outline-none transition placeholder:text-faint hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-sm";
const imageBox = "h-28 sm:h-36";
const aiButton = "flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border py-2 text-center text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const plainButton = "border-line bg-field text-muted hover:bg-ink/5";
const softButton = "border-soft-line bg-soft text-brand hover:bg-soft-hover";
const errorButton = "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400";

const NoteForm = ({ note, onCreated, onUpdated, onCancel }) => {

    const uid = useId();
    const formRef = useRef(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [aiError, setAiError] = useState("");
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [removeImage, setRemoveImage] = useState(false);
    const [enhancing, setEnhancing] = useState(false);
    const [original, setOriginal] = useState(null); // the text you typed, kept so Undo can bring it back

    // Hide any error message after 3 seconds
    useEffect(() => {
        if (!error && !aiError) return;
        const timer = setTimeout(() => { setError(""); setAiError(""); }, 3000);
        return () => clearTimeout(timer);
    }, [error, aiError]);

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

    const dropNewImage = () => {
        setNewImage(null);
        setPreview("");
    };

    // X button: undo a new image first, otherwise remove the note's current image
    const clearImage = () => newImage ? dropNewImage() : setRemoveImage(true);

    // Cancel button: back to how the form started
    const resetForm = () => {
        dropNewImage();
        setRemoveImage(false);
        setOriginal(null);
        setError("");
        setAiError("");
    }

    // Enhance with AI button, and Enhance again
    const enhance = async () => {
        const { title, description } = formRef.current.elements;

        // Enhance again uses the text you originally typed, so the AI doesn't drift from your meaning
        const source = original || { title: title.value.trim(), description: description.value.trim() };
        if (!source.title || !source.description) return setAiError("Write a title and description first");

        setAiError("");
        setEnhancing(true);

        try {
            const res = await api.post("/api/notes/enhance", source);
            title.value = res.data.enhanced.title;
            description.value = res.data.enhanced.description;
            setOriginal(source);
        } catch (err) {
            setAiError(err.response?.data?.message || "AI enhancement failed, please try again");
        } finally {
            setEnhancing(false);
        }
    };

    // Undo button: put back the text you typed
    const undoEnhance = () => {
        const { title, description } = formRef.current.elements;
        title.value = original.title;
        description.value = original.description;
        setOriginal(null);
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
            const res = note ? await api.put(`/api/notes/${note._id}`, data) : await api.post("/api/notes", data);

            if (note) onUpdated(res.data.note);
            else {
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
        // Typing by hand after enhancing switches back to the single button, so Undo can't erase your edits
        <form ref={formRef} className="relative flex flex-col gap-4 sm:gap-5" onSubmit={handleSubmit} onReset={resetForm} onInput={() => { setError(""); setAiError(""); setOriginal(null); }}>
            <div className="flex gap-3.75">
                <div className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#4a0303,#7e0707)] text-white">
                    <Icon name={note ? "edit" : "plus"} size={note ? 20 : 24} />
                </div>

                <div>
                    <h2 className="my-1 text-[19px] text-ink">{note ? "Edit Note" : "Create Note"}</h2>
                    <p className="m-0 text-[13px] leading-[1.4] text-muted">
                        {note ? <>Change anything you like,<br />then save your note.</> : <>Let your ideas flow.<br />We'll help them take shape.</>}
                    </p>
                </div>
            </div>

            {error && (
                <div className="absolute inset-x-0 top-0 z-10 rounded-[10px] bg-card shadow-lg">
                    <Message error={error} />
                </div>
            )}

            <div className="flex flex-col gap-1.5">
                <label className={label} htmlFor={`${uid}-title`}>Title</label>
                <input type="text" name="title" id={`${uid}-title`} defaultValue={note?.title} maxLength={100} placeholder="e.g. a title even ai can't beat" className={`${field} h-11`} required />
            </div>

            <div className="flex flex-col gap-1.5">
                <label className={label} htmlFor={`${uid}-description`}>Description</label>
                <textarea name="description" id={`${uid}-description`} defaultValue={note?.description} maxLength={3000} placeholder="e.g. don't press that sparkle... unless you want magic." className={`${field} block h-24 resize-none pb-8 pt-2.5 sm:h-28`} />

                {original ? (
                    <div className="mt-1 grid grid-cols-2 gap-3">
                        <button type="button" onClick={undoEnhance} disabled={enhancing} className={`${aiButton} ${plainButton}`}>
                            <Icon name="back" size={18} /> Undo
                        </button>

                        <button type="button" onClick={enhance} disabled={enhancing} className={`${aiButton} ${aiError ? errorButton : softButton}`}>
                            {aiError || <><Icon name="spark" /> {enhancing ? "Enhancing..." : "Enhance again"}</>}
                        </button>
                    </div>
                ) : (
                    <button type="button" onClick={enhance} disabled={enhancing} className={`${aiButton} ${aiError ? errorButton : softButton} mt-1`}>
                        {aiError || <><Icon name="spark" /> {enhancing ? "Enhancing..." : "Enhance with AI"}</>}
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <span className={label}>
                    {note ? "Image" : "Add Image"}{" "}
                    <em className="font-normal not-italic text-faint">(optional)</em>
                </span>

                <input type="file" id={`${uid}-image`} accept="image/png,image/jpeg,image/webp" onChange={e => { pickImage(e.target.files[0]); e.target.value = ""; }} className="peer sr-only" />

                {shownImage ? (
                    <div className={`${imageBox} relative overflow-hidden rounded-[10px] border border-line bg-field`}>
                        <img src={shownImage} alt="Image preview" className="size-full object-cover" draggable="false" />

                        <button type="button" onClick={clearImage} aria-label="Remove image" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-card/90 text-brand shadow-md transition hover:bg-card active:scale-95">
                            <Icon name="x" size={16} />
                        </button>
                    </div>
                ) : (
                    <label
                        htmlFor={`${uid}-image`}
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => { e.preventDefault(); pickImage(e.dataTransfer.files[0]); }}
                        className={`${imageBox} peer-focus-visible:ring-4 peer-focus-visible:ring-brand/10 flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[10px] border border-dashed border-line bg-field text-center text-[13px] leading-normal text-muted transition hover:border-brand/50 hover:bg-soft max-sm:px-3`}
                    >
                        <Icon name="image" size={30} />
                        <span className="max-sm:hidden">Drag & drop an image here<br />or click to browse</span>
                        <span className="sm:hidden">Tap to choose an image</span>
                        <small className="text-[11px] text-faint">JPG, PNG, WebP (Max 10MB)</small>
                    </label>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:pt-5">
                <button type="reset" onClick={onCancel} className={`flex h-11 items-center justify-center gap-2 rounded-[10px] border text-sm font-medium transition active:scale-[0.98] ${plainButton}`}>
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