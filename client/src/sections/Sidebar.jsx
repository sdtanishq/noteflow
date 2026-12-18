import { useState } from "react";
import Icon from "../components/Icon"
import api from "../api";

const Sidebar = ({ onCreated }) => {

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async event => {
        event.preventDefault();
        if (saving) return;

        const form = event.currentTarget;
        const data = new FormData(form);
        const image = data.get("image");

        if (!image?.size) data.delete("image");
        else if (image.size > 10 * 1024 * 1024) return setError("Image must be under 10MB");

        setError("");
        setSaving(true);

        try {
            const res = await api.post("/api/notes", data);
            onCreated(res.data.note);
            form.reset();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save note");
        } finally {
            setSaving(false);
        }
    }

    return (
        <aside className="hidden h-max min-h-0 w-full self-start overflow-hidden rounded-[14px] border border-[#e6eef5] bg-white/88 px-3.5 py-4 shadow-[0_7px_28px_rgba(79,103,139,0.08)] sm:block sm:rounded-[17px] sm:p-5 min-[851px]:sticky min-[851px]:top-22 min-[851px]:-mb-20 min-[851px]:max-h-[calc(100dvh-7rem)] min-[851px]:overflow-y-auto min-[851px]:w-auto">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                <div className="flex gap-3.75">
                    <div className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#4a0303,#7e0707)] text-white">
                        <Icon name="plus" size="24" />
                    </div>

                    <div>
                        <h2 className="my-1 text-[19px]">
                            Create Note
                        </h2>
                        <p className="m-0 text-[13px] leading-[1.4] text-[#687796]">
                            Let your ideas flow.<br />We'll help them take shape.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-800" htmlFor="note-title">
                        Title
                    </label>
                    <input type="text" name="title" id="note-title" placeholder="e.g. a title even ai can't beat..." className="h-11 w-full rounded-[10px] border border-[#d8e3ed] bg-white px-3 text-base text-[#1c2544] outline-none transition placeholder:text-[#9aa6bb] hover:border-[#c3d2e0] focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:text-sm" required />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-800" htmlFor="note-description">
                        Description
                    </label>
                    <div className="relative">
                        <textarea name="description" id="note-description" placeholder="e.g. don't press that sparkle... unless you want magic." className="block h-32 w-full resize-none pb-8 pt-2.5 rounded-[10px] border border-[#d8e3ed] bg-white px-3 text-base text-[#1c2544] outline-none transition placeholder:text-[#9aa6bb] hover:border-[#c3d2e0] focus:border-[#7e0707] focus:ring-4 focus:ring-[#7e0707]/10 sm:text-sm" />

                        <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] leading-none text-[#8793a8]"></span>
                    </div>

                    <button type="button" className="mt-1 flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#f0d4d4] bg-[#fbf1f1] text-sm font-semibold text-[#7e0707] transition hover:bg-[#f7e3e3] active:scale-[0.98]">
                        <Icon name="spark" /> Enhance with AI
                    </button>
                </div>

                <div className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-slate-800">
                        Add Image{" "}
                        <em className="font-normal not-italic text-[#8491a9]">(optional)</em>
                    </span>

                    <input type="file" name="image" id="note-image" accept="image/png,image/jpeg,image/webp" className="peer sr-only" />

                    <label htmlFor="note-image" className="peer-focus-visible:ring-4 peer-focus-visible:ring-[#7e0707]/10 flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[10px] border border-dashed border-[#c7d7e4] bg-[#fbfdff] text-center text-[13px] leading-normal text-[#586482] transition hover:border-[#7e0707]/50 hover:bg-[#fdf7f7] max-sm:px-3">
                        <>
                            <Icon name="image" size={30} />
                            <span>Drag & drop an image here<br />or click to browse</span>
                            <small className="text-[11px] text-[#8491a9]">JPG, PNG, GIF, WebP (Max 10MB)</small>
                        </>
                    </label>
                </div>

                {error && <p role="alert" className="-mb-2 text-sm text-red-700">{error}</p>}

                <div className="grid grid-cols-2 gap-3 border-t border-[#eef3f8] pt-5">
                    <button type="reset" className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#d8e3ed] bg-white text-sm font-medium text-[#465575] transition hover:border-[#cbd5e1] hover:bg-[#f8fafc] active:scale-[0.98]">
                        <Icon name="x" /> Cancel
                    </button>

                    <button className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-linear-to-br from-[#4a0303] to-[#7e0707] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(126,7,7,0.25)] transition hover:opacity-90 hover:shadow-[0_6px_16px_rgba(126,7,7,0.35)] active:scale-[0.98]">
                        <Icon name="check" /> {saving ? "Saving..." : "Save Note"}
                    </button>
                </div>
            </form>
        </aside>
    )
}

export default Sidebar