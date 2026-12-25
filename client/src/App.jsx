import { useEffect, useState } from "react"
import { Routes, Route, useParams, useLocation, useNavigate } from "react-router-dom"
import api from "./api"
import formatNote from "./utils/formatNote"
import { useConfirm } from "./components/ConfirmProvider"
import Authentication from "./auth/Authentication"
import ResetPassword from "./auth/ResetPassword"
import Header from "./sections/Header"
import Sidebar from "./sections/Sidebar"
import StatsCard from "./sections/StatsCard"
import Search from "./sections/Search"
import NotesGrid from "./sections/NotesGrid"
import NoteDetail from "./components/NoteDetail"
import NoteDialog from "./components/NoteDialog"
import SharedNote from "./components/SharedNote"
import Message from "./components/Message"
import Profile from "./auth/Profile"

const DetailPage = ({ notes, loading, onDelete, onEdit, onShare, onPin, onPdf }) => {
    const { id } = useParams();
    const note = notes.find(n => n._id === id);

    if (loading) return <p className="p-10 text-center text-faint">Loading...</p>;
    if (!note) return <Message error="Note not found." className="mx-auto mt-10 w-[min(420px,calc(100%-32px))]" />;

    return (
        <NoteDetail
            note={note}
            onDelete={() => onDelete(note._id)}
            onEdit={() => onEdit(note)}
            onShare={() => onShare(note)}
            onPin={() => onPin(note)}
            onPdf={() => onPdf(note)}
        />
    )
}

const App = () => {

    const { pathname } = useLocation();
    const navigate = useNavigate();
    const confirm = useConfirm();

    const [tab, setTab] = useState("All Notes");
    const [notes, setNotes] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [message, setMessage] = useState("");
    const [notice, setNotice] = useState("");

    // 401 means logged out, so go to login. Anything else shows a message.
    const handleError = (err, fallback) => {
        if (err.response?.status === 401) navigate("/login", { replace: true });
        else setMessage(err.response ? err.response.data?.message || fallback : "Can't reach the server. Please try again.");
    }

    // Runs an action and shows a message if it fails
    const run = async (action, fallback) => {
        try {
            await action();
        } catch (err) {
            handleError(err, fallback);
        }
    }

    // Load the user, then every page of notes (50 at a time)
    useEffect(() => {
        if (pathname === "/login" || pathname.startsWith("/shared/") || pathname.startsWith("/reset-password/") || pathname.startsWith("/profile/")) return;

        api.get("/api/auth/check-auth")
            .then(res => setUser(res.data.user))
            .catch(() => { });

        const loadNotes = async () => {
            let all = [];
            let page = 1;
            let hasMore = true;

            await run(async () => {
                while (hasMore) {
                    const res = await api.get("/api/notes", { params: { page, limit: 50 } });
                    all = [...all, ...res.data.notes.map(formatNote)];
                    setNotes(all);
                    hasMore = res.data.hasMore;
                    page++;
                }
            }, "Could not load notes");

            setLoading(false);
        };

        loadNotes();
    }, []);

    // Hide the message after 4 seconds
    useEffect(() => {
        if (!message && !notice) return;
        const timer = setTimeout(() => { setMessage(""); setNotice(""); }, 4000);
        return () => clearTimeout(timer);
    }, [message, notice]);

    const addNote = note => setNotes(prev => [formatNote(note), ...prev]);

    const updateNote = note => setNotes(prev => prev.map(n => n._id === note._id ? formatNote(note) : n));

    const updateShareToken = (id, shareToken) => setNotes(prev => prev.map(n => n._id === id ? { ...n, shareToken } : n));

    const closeForm = () => {
        setCreateOpen(false);
        setEditing(null);
    }

    const deleteNote = async id => {
        const ok = await confirm({ title: "Delete this note?", message: "This can't be undone.", confirmText: "Delete" });
        if (!ok) return;

        run(async () => {
            await api.delete(`/api/notes/${id}`);
            navigate("/");
            setNotes(prev => prev.filter(n => n._id !== id));
        }, "Could not delete note");
    }

    const shareNote = note => run(async () => {
        let token = note.shareToken;

        if (!token) {
            token = (await api.post(`/api/notes/${note._id}/share`)).data.shareToken;
            updateShareToken(note._id, token);
        }

        const stop = await confirm({
            title: "Share this note",
            message: "Anyone with this link can view the title, description and image. They can't edit it.",
            icon: "link",
            link: `${window.location.origin}/shared/${token}`,
            cancelText: "Close",
            confirmText: "Stop sharing"
        });
        if (!stop) return;

        await api.delete(`/api/notes/${note._id}/share`);
        updateShareToken(note._id, null);
    }, "Could not share note");

    const togglePin = note => run(async () => {
        const res = note.isPinned
            ? await api.delete(`/api/notes/${note._id}/pin`)
            : await api.post(`/api/notes/${note._id}/pin`);

        setNotes(prev => prev.map(n => n._id === note._id ? { ...n, isPinned: res.data.isPinned, pinnedAt: res.data.pinnedAt } : n));
    }, "Could not update pin");

    const downloadPdf = note => run(async () => {
        const res = await api.get(`/api/notes/${note._id}/pdf`, { responseType: "blob" });
        const fileName = note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "note";

        const url = URL.createObjectURL(res.data);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${fileName}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
    }, "Could not download PDF");

    const logout = async () => {
        const ok = await confirm({ title: "Log out?", message: "You'll need to log in again to see your notes.", confirmText: "Log out", icon: "logout" });
        if (!ok) return;

        run(async () => {
            await api.post("/api/auth/logout");
            setNotes([]);
            setUser(null);
            navigate("/login", { replace: true });
        }, "Could not log out");
    }

    const profileLink = async () => {
        const ok = await confirm({
            title: "Update your profile?",
            message: "For your security, we'll email you a link. It works once and expires in 15 minutes.",
            confirmText: "Send link",
            icon: "edit"
        });
        if (!ok) return;

        run(async () => {
            const res = await api.post("/api/auth/profile/link");
            setNotice(`Link sent to ${res.data.email}`);
        }, "Could not send the link");
    }

    if (pathname === "/login") return <Authentication />;
    if (pathname.startsWith("/shared/")) return <Routes><Route path="/shared/:token" element={<SharedNote />} /></Routes>;
    if (pathname.startsWith("/reset-password/")) return <Routes><Route path="/reset-password/:token" element={<ResetPassword />} /></Routes>;
    if (pathname.startsWith("/profile/")) return <Routes><Route path="/profile/:token" element={<Profile />} /></Routes>;

    return (
        <main className="min-h-screen pb-20 sm:pb-0 select-none">
            <Header tab={tab} setTab={setTab} user={user} onLogout={logout} onCreate={() => setCreateOpen(true)} onProfile={profileLink} />

            <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 mx-auto w-[min(420px,calc(100%-32px))] rounded-[10px] bg-card sm:bottom-6">
                <Message error={message} notice={notice} />
            </div>

            <NoteDialog open={createOpen || editing !== null} note={editing} onClose={closeForm} onCreated={addNote} onUpdated={updateNote} />

            <Routes>
                <Route path="/" element={
                    <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
                        <Sidebar onCreated={addNote} />

                        <section className="min-w-0">
                            <div className="sticky top-14 z-4 -mt-2 mb-0 flex flex-wrap gap-3.25 pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-page before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5 xl:flex-nowrap">
                                <StatsCard notes={notes} />
                                <Search search={search} setSearch={setSearch} />
                            </div>

                            <NotesGrid tab={tab} search={search} notes={notes} onDelete={deleteNote} onEdit={setEditing} onShare={shareNote} />
                        </section>
                    </div>
                } />

                <Route path="/:id" element={
                    <DetailPage notes={notes} loading={loading} onDelete={deleteNote} onEdit={setEditing} onShare={shareNote} onPin={togglePin} onPdf={downloadPdf} />
                } />
            </Routes>
        </main>
    )
}

export default App