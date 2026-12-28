import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import api from "../api"
import { useConfirm } from "../components/useConfirm"
import useMessage from "../components/useMessage"

// Pages that must not load account data
const publicPages = ["/login", "/shared/", "/reset-password/", "/change-email/", "/delete-account/"]

const formatNote = note => {
    const created = new Date(note.createdAt)

    return {
        ...note,
        image: note.imageUrl,
        type: note.imageUrl ? "Image" : "Text",
        date: created.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
        time: created.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    }
}

const saveFile = (blob, title) => {
    const name = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50)
    const link = document.createElement("a")

    link.href = URL.createObjectURL(blob)
    link.download = `${name || "note"}.pdf`
    link.click()
    URL.revokeObjectURL(link.href)
}

const useNotes = () => {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const confirm = useConfirm()
    const [notes, setNotes] = useState([])
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useMessage()
    const [notice, setNotice] = useMessage()

    const showError = (err, fallback) => {
        if (err.response?.status === 401) navigate("/login", { replace: true })
        else setMessage(err.response ? err.response.data?.message || fallback : "Can't reach the server. Please try again.")
    }

    const run = async (action, fallback) => {
        try {
            await action()
        } catch (err) {
            showError(err, fallback)
        }
    }

    useEffect(() => {
        if (publicPages.some(page => pathname.startsWith(page))) return

        const loadNotes = async () => {
            try {
                let all = []
                let page = 1
                let hasMore = true

                while (hasMore) {
                    const res = await api.get("/api/notes", { params: { page, limit: 50 } })
                    all = [...all, ...res.data.notes.map(formatNote)]
                    setNotes(all)
                    hasMore = res.data.hasMore
                    page++
                }
            } catch (err) {
                showError(err, "Could not load notes")
            }

            setLoading(false)
        }

        api.get("/api/auth/check-auth")
            .then(res => setUser(res.data.user))
            .catch(() => { })
        loadNotes()
        // Load once on first mount, not on every page change
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const changeNote = (id, changes) =>
        setNotes(old => old.map(note => note._id === id ? { ...note, ...changes } : note))

    const addNote = note => setNotes(old => [formatNote(note), ...old])

    const updateNote = note => changeNote(note._id, formatNote(note))

    const deleteNote = async id => {
        const ok = await confirm({ title: "Delete this note?", message: "This can't be undone.", confirmText: "Delete" })
        if (!ok) return

        run(async () => {
            await api.delete(`/api/notes/${id}`)
            navigate("/")
            setNotes(old => old.filter(note => note._id !== id))
        }, "Could not delete note")
    }

    const shareNote = note => run(async () => {
        const url = `/api/notes/${note._id}/share`
        let token = note.shareToken

        if (!token) {
            token = (await api.post(url)).data.shareToken
            changeNote(note._id, { shareToken: token })
        }

        const stopSharing = await confirm({
            title: "Share this note",
            message: "Anyone with this link can view the title, description and image. They can't edit it.",
            icon: "link",
            link: `${window.location.origin}/shared/${token}`,
            cancelText: "Close",
            confirmText: "Stop sharing"
        })
        if (!stopSharing) return

        await api.delete(url)
        changeNote(note._id, { shareToken: null })
    }, "Could not share note")

    const togglePin = note => run(async () => {
        const url = `/api/notes/${note._id}/pin`
        const { data } = note.isPinned ? await api.delete(url) : await api.post(url)

        changeNote(note._id, { isPinned: data.isPinned, pinnedAt: data.pinnedAt })
    }, "Could not update pin")

    const downloadPdf = note => run(async () => {
        const theme = document.documentElement.classList.contains("dark") ? "dark" : "light"
        const res = await api.get(`/api/notes/${note._id}/pdf`, { params: { theme }, responseType: "blob" })
        saveFile(res.data, note.title)
    }, "Could not download PDF")

    const logout = async () => {
        const ok = await confirm({ title: "Log out?", message: "You'll need to log in again to see your notes.", confirmText: "Log out", icon: "logout" })
        if (!ok) return

        run(async () => {
            await api.post("/api/auth/logout")
            setNotes([])
            setUser(null)
            navigate("/login", { replace: true })
        }, "Could not log out")
    }

    const requestDelete = async () => {
        const ok = await confirm({
            title: "Delete your account?",
            message: "Your notes, images and shared links will be permanently removed. We'll email you a link to confirm.",
            confirmText: "Send link"
        })
        if (!ok) return

        run(async () => {
            const res = await api.post("/api/auth/delete-link")
            setNotice(`Link sent to ${res.data.email}. It works for 15 minutes.`)
        }, "Could not send the link")
    }

    const saveProfile = saved => {
        setUser(old => ({ ...old, ...saved }))
        setNotice("Profile updated")
    }

    return { notes, user, loading, message, notice, addNote, updateNote, deleteNote, shareNote, togglePin, downloadPdf, logout, saveProfile, requestDelete }
}

export default useNotes