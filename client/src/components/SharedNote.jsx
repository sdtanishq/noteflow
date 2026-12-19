import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import api from "../api"
import Icon from "./Icon"

const SharedNote = () => {
    const { token } = useParams();
    const [note, setNote] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        api.get(`/api/share/${token}`)
            .then(res => setNote(res.data.note))
            .catch(() => setFailed(true));
    }, [token]);

    if (failed || !note) {
        return (
            <p className="p-10 text-center text-[#8793a7] [font-family:'DM_Sans',sans-serif]">
                {failed ? "This link is invalid or was removed." : "Loading..."}
            </p>
        );
    }

    const isImage = Boolean(note.imageUrl);

    return (
        <section className="mx-auto w-[calc(100%-16px)] py-6 [font-family:'DM_Sans',sans-serif] sm:w-[min(860px,calc(100%-32px))] sm:py-12">
            <div className="rounded-2xl border border-[#f3dcdc] bg-[#fdf8f8] p-4 shadow-[0_14px_40px_rgba(126,7,7,0.07)] sm:rounded-[22px] sm:p-7">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#f3dcdc] bg-[#fbf1f1] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#7e0707] sm:mb-4">
                    <Icon name={isImage ? "image" : "text"} size={14} />
                    {isImage ? "Image" : "Text"} Note
                </div>

                <h1 className="m-0 wrap-break-word text-[28px] font-semibold leading-[1.15] tracking-[-1px] text-[#111633] sm:text-[40px]">
                    {note.title}
                </h1>

                {note.imageUrl && (
                    <img src={note.imageUrl} alt={note.title} className="mt-5 block w-full rounded-xl object-cover sm:max-h-130" />
                )}

                <p className="mt-5 whitespace-pre-wrap wrap-break-word text-base leading-normal text-[#2a3150] sm:text-xl">
                    {note.description}
                </p>

                <p className="mt-6 border-t border-[#f3e6e6] pt-4 text-sm text-[#8090aa]">
                    Shared by <span className="font-semibold text-[#7e0707]">{note.ownerName}</span>
                </p>
            </div>
        </section>
    )
}

export default SharedNote