import { useRef, useState } from "react"
import api, { errorText } from "../api"
import Icon from "../components/Icon"
import Message from "../components/Message"
import useMessage from "../components/useMessage"
import ImageField from "./ImageField"

const label = "text-[13px] font-semibold text-ink"
const field = "w-full rounded-xl border border-ink/10 bg-card px-4 text-base text-ink outline-none transition placeholder:text-faint hover:border-ink/20 focus:border-brand/60 focus:ring-4 focus:ring-brand/10 read-only:opacity-60 sm:text-sm"
const aiButton = "relative flex h-11 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl border px-3 text-sm font-semibold transition"
const aiIdle = "border-ink/10 bg-card text-ink hover:border-soft-line hover:bg-soft disabled:opacity-50"
const aiWorking = "border-transparent bg-linear-to-r from-[#4a0303] via-[#c0392b] to-[#4a0303] text-white shadow-[0_0_20px_rgba(192,57,43,0.55)]"
const sparkle = "pointer-events-none absolute text-white/80 motion-safe:animate-ping"

const NoteForm = ({ note, onCreated, onUpdated, onCancel }) => {
    const formRef = useRef(null)
    const [saving, setSaving] = useState(false)
    const [enhancing, setEnhancing] = useState(false)
    const [error, setError] = useMessage()
    const [newImage, setNewImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [removeImage, setRemoveImage] = useState(false)
    const [typed, setTyped] = useState(null) // text from before AI changed it, for Undo

    const shownImage = preview || (note?.image && !removeImage ? note.image : "")

    const pickImage = file => {
        setError("")
        setNewImage(file)
        setPreview(URL.createObjectURL(file))
    }

    const dropNewImage = () => {
        setNewImage(null)
        setPreview("")
    }

    const removeShownImage = () => {
        if (newImage) dropNewImage()
        else setRemoveImage(true)
    }

    // Also runs on typing, so Undo can't erase edits made by hand
    const clearErrorAndUndo = () => {
        setError("")
        setTyped(null)
    }

    const resetForm = () => {
        dropNewImage()
        setRemoveImage(false)
        clearErrorAndUndo()
    }

    const fillText = text => {
        const { title, description } = formRef.current.elements
        title.value = text.title
        description.value = text.description
    }

    const enhance = async () => {
        const { title, description } = formRef.current.elements
        // Enhancing again starts from your own text, so the AI doesn't drift from your meaning
        const source = typed || { title: title.value.trim(), description: description.value.trim() }
        if (!source.title || !source.description) return setError("Write a title and description first")

        setError("")
        setEnhancing(true)

        try {
            const res = await api.post("/api/notes/enhance", source)
            fillText(res.data.enhanced)
            setTyped(source)
        } catch (err) {
            setError(errorText(err, "AI enhancement failed, please try again"))
        } finally {
            setEnhancing(false)
        }
    }

    const undoEnhance = () => {
        fillText(typed)
        setTyped(null)
    }

    const submit = async event => {
        event.preventDefault()
        // Pressing Enter must not save while the AI is still writing
        if (saving || enhancing) return

        const form = event.currentTarget
        const data = new FormData(form)
        if (newImage) data.set("image", newImage)
        if (note && removeImage) data.append("removeImage", "true")

        setError("")
        setSaving(true)

        try {
            if (note) {
                const res = await api.put(`/api/notes/${note._id}`, data)
                onUpdated(res.data.note)
            } else {
                const res = await api.post("/api/notes", data)
                onCreated(res.data.note)
                form.reset()
            }
        } catch (err) {
            setError(errorText(err, "Could not save note"))
        } finally {
            setSaving(false)
        }
    }

    const enhanceLabel = enhancing ? "Working some magic..." : typed ? "Enhance again" : "Enhance with AI"

    return (
        <form ref={formRef} className="relative flex flex-col gap-4" onSubmit={submit} onReset={resetForm} onInput={clearErrorAndUndo}>
            <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-brand">
                    <Icon name={note ? "edit" : "plus"} size={22} />
                </span>
                <div>
                    <h2 className="text-lg font-semibold text-ink">{note ? "Edit Note" : "Create Note"}</h2>
                    <p className="text-xs text-faint">{note ? "Change anything, then save." : "Let your ideas flow."}</p>
                </div>
            </div>

            {error && (
                <div className="absolute inset-x-0 top-0 z-10 rounded-[10px] bg-card shadow-lg">
                    <Message error={error} />
                </div>
            )}

            <label className="flex flex-col gap-1.5">
                <span className={label}>Title</span>
                <input name="title" defaultValue={note?.title} readOnly={enhancing} maxLength={100} placeholder="e.g. a title even ai can't beat" className={`${field} h-12`} required />
            </label>

            <label className="flex flex-col gap-1.5">
                <span className={label}>Description</span>
                <textarea name="description" defaultValue={note?.description} readOnly={enhancing} maxLength={3000} placeholder="e.g. don't press that sparkle... unless you want magic." className={`${field} h-28 resize-none py-3`} />
            </label>

            <div className="flex gap-2">
                <button type="button" onClick={enhance} disabled={enhancing || saving} aria-busy={enhancing} className={`${aiButton} ${enhancing ? aiWorking : aiIdle}`}>
                    {enhancing && (
                        <>
                            <span className={`${sparkle} left-5 top-1.5`}><Icon name="spark" size={10} /></span>
                            <span className={`${sparkle} bottom-1.5 left-12 [animation-delay:300ms]`}><Icon name="spark" size={8} /></span>
                            <span className={`${sparkle} right-6 top-2 [animation-delay:600ms]`}><Icon name="spark" size={12} /></span>
                        </>
                    )}
                    <span className={enhancing ? "motion-safe:animate-spin" : "text-brand"}><Icon name="spark" size={18} /></span>
                    <span className={enhancing ? "motion-safe:animate-pulse" : ""}>{enhanceLabel}</span>
                </button>

                {typed && (
                    <button type="button" onClick={undoEnhance} disabled={enhancing || saving} className="h-11 rounded-xl border border-ink/10 bg-card px-4 text-sm font-semibold text-muted transition-colors hover:border-soft-line hover:bg-soft disabled:opacity-50">Undo</button>
                )}
            </div>

            <ImageField title={note ? "Image" : "Add Image"} image={shownImage} onPick={pickImage} onRemove={removeShownImage} onError={setError} />

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
                <button type="reset" onClick={onCancel} disabled={enhancing} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-field text-sm font-semibold text-muted hover:bg-ink/5 disabled:opacity-50">
                    <Icon name="x" size={18} /> Cancel
                </button>
                <button type="submit" disabled={saving || enhancing} className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#7e0707] bg-linear-to-br from-[#4a0303] to-[#7e0707] bg-origin-border text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                    <Icon name="check" size={18} /> {saving ? "Saving..." : note ? "Save Changes" : "Save Note"}
                </button>
            </div>
        </form>
    )
}

export default NoteForm