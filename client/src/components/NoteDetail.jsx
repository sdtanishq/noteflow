import { Link } from "react-router-dom"
import Icon from "./Icon"

const button = "flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border text-sm font-medium whitespace-nowrap transition duration-200 hover:-translate-y-px sm:flex-none sm:px-4";
const softButton = `${button} border-[#f0d4d4] bg-[#fbf1f1] text-[#7e0707] hover:border-[#e8bcbc] hover:bg-[#f7e3e3]`;
const dangerButton = `${button} border-[#7e0707] bg-[#7e0707] text-white hover:border-[#5a0505] hover:bg-[#5a0505]`;

const NoteDetail = ({ note, onDelete, onEdit, onShare, onPin, onPdf }) => {

    if (!note) return null;

    const isImage = note.type === "Image";

    return (
        <section className="mx-auto w-[calc(100%-16px)] pt-3 pb-6 sm:w-[min(860px,calc(100%-32px))] sm:pt-7.5 sm:pb-17.5">
            {/* Back Button */}
            <Link to="/" className="mb-3 inline-flex items-center gap-1.5 rounded-full border-0 bg-transparent py-2 pr-3.5 pl-2 text-[#687796] transition duration-200 hover:bg-[#fbf1f1] hover:text-[#7e0707] sm:mb-5.5">
                <Icon name="back" size={18} /> Back to notes
            </Link>

            <div className="rounded-2xl border border-[#f3dcdc] bg-[#fdf8f8] p-3.5 shadow-[0_14px_40px_rgba(126,7,7,0.07)] sm:rounded-[22px] sm:p-7">

                {/* Badge and buttons */}
                <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#f3dcdc] bg-[#fbf1f1] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#7e0707]">
                        <Icon name={isImage ? "image" : "text"} size={14} />
                        {note.type} Note
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <button type="button" onClick={onPin} aria-label={note.isPinned ? "Unpin note" : "Pin note"} className={softButton}>
                            <Icon name="pin" size={20} /><span className="max-sm:hidden">{note.isPinned ? "Unpin" : "Pin"}</span>
                        </button>

                        <button type="button" onClick={onPdf} aria-label="Download PDF" className={softButton}>
                            <Icon name="download" size={20} /><span className="max-sm:hidden">PDF</span>
                        </button>

                        <button type="button" onClick={onEdit} aria-label="Edit note" className={softButton}>
                            <Icon name="edit" size={20} /><span className="max-sm:hidden">Edit</span>
                        </button>

                        <button type="button" onClick={onShare} aria-label="Share note" className={softButton}>
                            <Icon name="share" size={20} /><span className="max-sm:hidden">Share</span>
                        </button>

                        <button type="button" onClick={onDelete} aria-label="Delete note" className={dangerButton}>
                            <Icon name="trash" size={20} /><span className="max-sm:hidden">Delete</span>
                        </button>
                    </div>
                </div>

                {/* Title */}
                <h1 className="m-0 mb-4 wrap-break-word text-[28px] leading-[1.15] font-semibold tracking-[-1px] text-[#111633] min-[400px]:text-[32px] sm:mb-6 sm:text-[clamp(34px,4vw,48px)] sm:leading-[1.1] sm:tracking-[-1.6px]">
                    {note.title}
                </h1>

                {/* Image */}
                {note.image && (
                    <img src={note.image} alt={note.title} className="block aspect-4/3 w-full rounded-xl object-cover shadow-[0_10px_30px_rgba(126,7,7,0.10)] sm:aspect-auto sm:max-h-130 sm:rounded-[17px]" draggable="false" />
                )}

                {/* Description */}
                <p className="mt-4 mb-5 max-w-205 wrap-break-word text-base leading-[1.5] text-[#2a3150] sm:mt-6.25 sm:mb-7 sm:text-xl sm:leading-[1.45] select-text">
                    {note.description}
                </p>

                {/* Date */}
                <div className="flex items-center gap-2.5 border-t border-[#f3e6e6] pt-3 text-xs text-[#8090aa] sm:pt-4 sm:text-sm">
                    {note.date}
                    <span className="size-1.5 rounded-full bg-[#7e0707]/40" />
                    {note.time}
                </div>
            </div>
        </section>
    )
}

export default NoteDetail