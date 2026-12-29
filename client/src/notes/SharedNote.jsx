import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import api from "../api"
import Icon from "../components/Icon"
import Message from "../components/Message"

const SharedNote = () => {
    const { token } = useParams()
    const [note, setNote] = useState(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        api.get(`/api/share/${token}`)
            .then(res => setNote(res.data.note))
            .catch(() => setFailed(true))
    }, [token])

    if (failed) return <Message error="This link is invalid or was removed." className="mx-auto mt-10 w-[min(420px,calc(100%-32px))]" />
    if (!note) return <p className="p-10 text-center text-faint">Loading...</p>

    const type = note.imageUrl ? "Image" : "Text"

    return (
        <section className="mx-auto w-[calc(100%-16px)] py-5 sm:w-[min(820px,calc(100%-32px))] sm:py-10">
            <div>
                <div className="mb-5 flex items-center justify-center gap-2">
                    <img src="/noteflow.png" alt="" className="size-8 object-contain dark:brightness-175" draggable="false" />
                    <strong className="font-brand text-xl font-semibold tracking-wide text-brand">noteflow</strong>
                </div>

                <div className="rounded-3xl border border-line bg-card p-4 shadow-[0_10px_30px_rgba(82,101,137,0.08)] sm:p-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-brand">
                        <Icon name={type === "Image" ? "image" : "text"} size={14} />
                        {type} Note
                    </span>

                    <h1 className="mt-4 wrap-break-word text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{note.title}</h1>

                    {note.imageUrl && <img src={note.imageUrl} alt={note.title} className="mt-5 block w-full rounded-2xl object-cover sm:max-h-105" />}

                    {note.description && <p className="mt-5 whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-ink sm:text-lg">{note.description}</p>}

                    <p className="mt-6 border-t border-line pt-4 text-sm text-faint">
                        Shared by <span className="font-semibold text-brand">{note.ownerName}</span>
                    </p>
                </div>
            </div>
        </section>
    )
}

export default SharedNote