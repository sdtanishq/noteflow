import { useEffect, useState } from "react"
import { Routes, Route, useParams, useLocation, useNavigate } from "react-router-dom"
import api from "./api"
import { useConfirm } from "./components/ConfirmProvider"
import Authentication from "./auth/Authentication"
import Header from "./sections/Header"
import Sidebar from "./sections/Sidebar"
import StatsCard from "./sections/StatsCard"
import Search from "./sections/Search"
import NotesGrid from "./sections/NotesGrid"
import NoteDetail from "./components/NoteDetail"
import NoteDialog from "./components/NoteDialog"
import SharedNote from "./components/SharedNote"
import ResetPassword from "./auth/ResetPassword"


const formatNote = note => {
    const created = new Date(note.createdAt);

    return {
        ...note,
        image: note.imageUrl,
        type: note.imageUrl ? "Image" : "Text",
        date: created.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }),
        time: created.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit"
        })
    }
}

const DetailPage = ({ notes, loading, onDelete, onEdit, onShare, onPin, onPdf }) => {
    const { id } = useParams();
    const note = notes.find(n => n._id === id);

    if (loading || !note) {
        return (
            <p className="p-10 text-center text-faint">
                {loading ? "Loading..." : "Note not found."}
            </p>
        );
    }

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

    // Load the user, then every page of notes (50 at a time)
    useEffect(() => {
        if (pathname === "/login" || pathname.startsWith("/shared/") || pathname.startsWith("/reset-password/")) return;
        if (pathname.startsWith("/reset-password/")) return <Routes><Route path="/reset-password/:token" element={<ResetPassword />} /></Routes>;

        api.get("/api/auth/check-auth")
            .then(res => setUser(res.data.user))
            .catch(() => { });

        const loadNotes = async () => {
            let all = [];
            let page = 1;
            let hasMore = true;

            try {
                while (hasMore) {
                    const res = await api.get("/api/notes", { params: { page, limit: 50 } });
                    all = [...all, ...res.data.notes.map(formatNote)];
                    setNotes(all);
                    hasMore = res.data.hasMore;
                    page++;
                }
            } catch (err) {
                handleError(err, "Could not load notes");
            } finally {
                setLoading(false);
            }
        };

        loadNotes();
    }, []);

    // 401 means logged out, so go to login. Anything else shows a message.
    const handleError = (err, fallback) => {
        if (err.response?.status === 401) {
            navigate("/login", { replace: true });
        } else {
            alert(err.response?.data?.message || fallback);
        }
    }

    const addNote = note => setNotes(prev => [formatNote(note), ...prev]);

    const updateNote = note => {
        setNotes(prev => prev.map(n => n._id === note._id ? formatNote(note) : n));
    }

    const closeForm = () => {
        setCreateOpen(false);
        setEditing(null);
    }

    const deleteNote = async id => {
        const ok = await confirm({
            title: "Delete this note?",
            message: "This can't be undone.",
            confirmText: "Delete"
        });
        if (!ok) return;

        try {
            await api.delete(`/api/notes/${id}`);
            navigate("/");
            setNotes(prev => prev.filter(n => n._id !== id));
        } catch (err) {
            handleError(err, "Could not delete note");
        }
    }

    const updateShareToken = (id, shareToken) => {
        setNotes(prev => prev.map(n => n._id === id ? { ...n, shareToken } : n));
    }

    const shareNote = async note => {
        try {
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
        } catch (err) {
            handleError(err, "Could not share note");
        }
    }

    const togglePin = async note => {
        try {
            const res = note.isPinned
                ? await api.delete(`/api/notes/${note._id}/pin`)
                : await api.post(`/api/notes/${note._id}/pin`);

            setNotes(prev => prev.map(n =>
                n._id === note._id
                    ? { ...n, isPinned: res.data.isPinned, pinnedAt: res.data.pinnedAt }
                    : n
            ));
        } catch (err) {
            handleError(err, "Could not update pin");
        }
    }

    const downloadPdf = async note => {
        try {
            const res = await api.get(`/api/notes/${note._id}/pdf`, { responseType: "blob" });
            const fileName = note.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "")
                .slice(0, 50) || "note";

            const url = URL.createObjectURL(res.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${fileName}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            handleError(err, "Could not download PDF");
        }
    }

    const logout = async () => {
        const ok = await confirm({
            title: "Log out?",
            message: "You'll need to log in again to see your notes.",
            confirmText: "Log out",
            icon: "logout"
        });
        if (!ok) return;

        try {
            await api.post("/api/auth/logout");
            setNotes([]);
            setUser(null);
            navigate("/login", { replace: true });
        } catch (err) {
            handleError(err, "Could not log out");
        }
    }

    if (pathname === "/login") return <Authentication />;

    if (pathname.startsWith("/shared/")) return <Routes><Route path="/shared/:token" element={<SharedNote />} /></Routes>;
    
    if (pathname.startsWith("/reset-password/")) return <Routes><Route path="/reset-password/:token" element={<ResetPassword />} /></Routes>;

    return (
        <main className="min-h-screen pb-20 sm:pb-0 select-none">
            <Header
                tab={tab}
                setTab={setTab}
                user={user}
                onLogout={logout}
                onCreate={() => setCreateOpen(true)}
            />

            <NoteDialog
                open={createOpen || editing !== null}
                note={editing}
                onClose={closeForm}
                onCreated={addNote}
                onUpdated={updateNote}
            />

            <Routes>
                <Route path="/" element={
                    <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
                        <Sidebar onCreated={addNote} />

                        <section className="min-w-0">
                            <div className="sticky top-14 z-4 -mt-2 mb-0 flex flex-wrap gap-3.25 pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-page before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5 xl:flex-nowrap">
                                <StatsCard notes={notes} />
                                <Search search={search} setSearch={setSearch} />
                            </div>

                            <NotesGrid
                                tab={tab}
                                search={search}
                                notes={notes}
                                onDelete={deleteNote}
                                onEdit={setEditing}
                                onShare={shareNote}
                            />
                        </section>
                    </div>
                } />

                <Route path="/:id" element={
                    <DetailPage
                        notes={notes}
                        loading={loading}
                        onDelete={deleteNote}
                        onEdit={setEditing}
                        onShare={shareNote}
                        onPin={togglePin}
                        onPdf={downloadPdf}
                    />
                } />
            </Routes>
        </main>
    )
}

export default App
