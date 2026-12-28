import { useId } from "react"
import Icon from "../components/Icon"

const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
const maxBytes = 10 * 1024 * 1024

const ImageField = ({ title, image, onPick, onRemove, onError }) => {
    const id = useId()

    const pick = file => {
        if (!file) return
        if (!allowedTypes.includes(file.type)) return onError("Only JPG, PNG or WebP images are allowed")
        if (file.size > maxBytes) return onError("Image must be under 10MB")

        onPick(file)
    }

    const chooseFile = event => {
        pick(event.target.files[0])
        // Lets the same file be picked again
        event.target.value = ""
    }

    const dropFile = event => {
        event.preventDefault()
        pick(event.dataTransfer.files[0])
    }

    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-ink">
                {title}{" "}
                <em className="font-normal not-italic text-faint">(optional)</em>
            </span>

            <input type="file" id={id} accept={allowedTypes.join()} onChange={chooseFile} className="peer sr-only" />

            {image ? (
                <div className="h-28 sm:h-36 relative overflow-hidden rounded-[10px] border border-ink/15 bg-card">
                    <img src={image} alt="Image preview" className="size-full object-cover" draggable="false" />

                    <button type="button" onClick={onRemove} aria-label="Remove image" className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 active:scale-95">
                        <Icon name="x" size={14} />
                    </button>
                </div>
            ) : (
                <label htmlFor={id} onDragOver={event => event.preventDefault()} onDrop={dropFile} className="h-28 sm:h-36 peer-focus-visible:ring-4 peer-focus-visible:ring-brand/10 flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[10px] border border-dashed border-ink/15 bg-card text-center text-[13px] leading-normal text-muted transition hover:border-brand/50 hover:bg-soft max-sm:px-3">
                    <Icon name="image" size={30} />
                    <span className="max-sm:hidden">Drag & drop an image here<br />or click to browse</span>
                    <span className="sm:hidden">Tap to choose an image</span>
                    <small className="text-[11px] text-faint">JPG, PNG, WebP (Max 10MB)</small>
                </label>
            )}
        </div>
    )
}

export default ImageField