import { useEffect, useId, useRef, useState } from "react"
import api, { errorText } from "../api"
import Icon from "../components/Icon"
import Message from "../components/Message"
import ImageField from "./ImageField"

const label = "text-[13px] font-semibold text-ink"
const field = "w-full rounded-[10px] border border-line bg-field px-3 text-base text-ink outline-none transition placeholder:text-faint hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-sm"
const button = "flex items-center justify-center gap-2 rounded-[10px] text-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
const aiButton = `${button} min-h-11 w-full border py-2 text-center font-semibold`
const plainColors = "border-line bg-field text-muted hover:bg-ink/5"
const softColors = "border-soft-line bg-soft text-brand hover:bg-soft-hover"
const errorColors = "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400"

const NoteForm = ({ note, onCreated, onUpdated, onCancel }) => {
    const id = useId()
    const formRef = useRef(null)
    const [saving, setSaving] = useState(false)
    const [enhancing, setEnhancing] = useState(false)
    const [error, setError] = useState("")
    const [aiError, setAiError] = useState("")
    const [newImage, setNewImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [removeImage, setRemoveImage] = useState(false)
    const [typed, setTyped] = useState(null) // text from before AI changed it, for Undo

    const shownImage = preview || (note?.image && !removeImage ? note.image : "")

    useEffect(() => {
        if (!error && !aiError) return
        const timer = setTimeout(() => { setError(""); setAiError("") }, 3000)
        return () => clearTimeout(timer)
    }, [error, aiError])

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
    const clearMessagesAndUndo = () => {
        setError("")
        setAiError("")
        setTyped(null)
    }

    const resetForm = () => {
        dropNewImage()
        setRemoveImage(false)
        clearMessagesAndUndo()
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
        if (!source.title || !source.description) return setAiError("Write a title and description first")

        setAiError("")
        setEnhancing(true)

        try {
            const res = await api.post("/api/notes/enhance", source)
            fillText(res.data.enhanced)
            setTyped(source)
        } catch (err) {
            setAiError(errorText(err, "AI enhancement failed, please try again"))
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
        if (saving) return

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

    const enhanceButton = (text, extra = "") => (
        <button type="button" onClick={enhance} disabled={enhancing} className={`${aiButton} ${aiError ? errorColors : softColors} ${extra}`}>
            {aiError || <><Icon name="spark" /> {enhancing ? "Enhancing..." : text}</>}
        </button>
    )

    return (
        <form ref={formRef} className="relative flex flex-col gap-4 sm:gap-5" onSubmit={submit} onReset={resetForm} onInput={clearMessagesAndUndo}>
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
                <label className={label} htmlFor={`${id}-title`}>Title</label>
                <input type="text" name="title" id={`${id}-title`} defaultValue={note?.title} maxLength={100} placeholder="e.g. a title even ai can't beat" className={`${field} h-11`} required />
            </div>

            <div className="flex flex-col gap-1.5">
                <label className={label} htmlFor={`${id}-description`}>Description</label>
                <textarea name="description" id={`${id}-description`} defaultValue={note?.description} maxLength={3000} placeholder="e.g. don't press that sparkle... unless you want magic." className={`${field} block h-24 resize-none pb-8 pt-2.5 sm:h-28`} />

                {typed ? (
                    <div className="mt-1 grid grid-cols-2 gap-3">
                        <button type="button" onClick={undoEnhance} disabled={enhancing} className={`${aiButton} ${plainColors}`}>
                            <Icon name="back" size={18} /> Undo
                        </button>
                        {enhanceButton("Enhance again")}
                    </div>
                ) : enhanceButton("Enhance with AI", "mt-1")}
            </div>

            <ImageField title={note ? "Image" : "Add Image"} image={shownImage} onPick={pickImage} onRemove={removeShownImage} onError={setError} />

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:pt-5">
                <button type="reset" onClick={onCancel} className={`${button} h-11 border font-medium ${plainColors}`}>
                    <Icon name="x" /> Cancel
                </button>
                <button type="submit" disabled={saving} className={`${button} h-11 bg-linear-to-br from-[#4a0303] to-[#7e0707] font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] hover:opacity-90 hover:shadow-[0_6px_16px_rgba(126,7,7,0.35)]`}>
                    <Icon name="check" /> {saving ? "Saving..." : note ? "Save Changes" : "Save Note"}
                </button>
            </div>
        </form>
    )
}

export default NoteForm