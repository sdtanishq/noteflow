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

const formatNote = note => {
  const created = new Date(note.createdAt);

  return {
    ...note,
    image: note.imageUrl,
    type: note.imageUrl ? "Image" : "Text",
    date: created.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    time: created.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
  }
}

const DetailPage = ({ notes, loading, onDelete, onEdit }) => {
  const { id } = useParams();
  const note = notes.find(n => n._id === id);

  if (loading || !note) {
    return (
      <p className="p-10 text-center text-[#8793a7]">
        {loading ? "Loading..." : "Note not found."}
      </p>
    );
  }

  return <NoteDetail note={note} onDelete={() => onDelete(note._id)} onEdit={() => onEdit(note)} />
}

const App = () => {

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [editIn, setEditIn] = useState("dialog");
  const isHome = pathname === "/";

  const [tab, setTab] = useState("All Notes");
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (pathname === "/login") return;

    api.get("/api/auth/check-auth")
      .then(res => setUser(res.data.user))
      .catch(() => { });

    api.get("/api/notes")
      .then(res => setNotes(res.data.notes.map(formatNote)))
      .catch(err => {
        if (err.response?.status === 401) navigate("/login", { replace: true });
        else console.error(err.response?.data?.message || err.message);
      })
      .finally(() => setLoading(false));
  }, [pathname]);

  // Clear any edit when the page changes
  useEffect(() => { setEditing(null); }, [pathname]);

  const addNote = note => setNotes(prev => [formatNote(note), ...prev]);

  const updateNote = note => {
    setNotes(prev => prev.map(n => n._id === note._id ? formatNote(note) : n));
    setEditing(null);
  };

  const startEdit = note => {
    const useSidebar = isHome && window.innerWidth >= 640;

    setEditing(note);
    setEditIn(useSidebar ? "sidebar" : "dialog");

    if (useSidebar && window.innerWidth <= 850) window.scrollTo({ top: 0, behavior: "smooth" });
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
      if (pathname !== "/") navigate("/");
      setNotes(prev => prev.filter(n => n._id !== id));
    } catch (err) {
      if (err.response?.status === 401) navigate("/login", { replace: true });
      else alert(err.response?.data?.message || "Could not delete note");
    }
  };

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
      alert(err.response?.data?.message || "Could not log out");
    }
  };

  // The dialog opens for: create on mobile, edit on mobile, edit on the detail page
  const dialogOpen = createOpen || (editing !== null && editIn === "dialog");

  if (pathname === "/login") return <Authentication />;

  return (
    <main className="min-h-screen pb-20 sm:pb-0 select-none">
      <Header tab={tab} setTab={setTab} user={user} onLogout={logout} onCreate={() => setCreateOpen(true)} />
      <NoteDialog open={dialogOpen} note={editing} onClose={closeForm} onCreated={addNote} onUpdated={updateNote} />

      <Routes>
        <Route path="/" element={
          <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
            <Sidebar note={editIn === "sidebar" ? editing : null} onCreated={addNote} onUpdated={updateNote} onCancel={() => setEditing(null)} />

            <section className="min-w-0">
              <div className="sticky top-14 z-4 -mt-2 mb-0 flex flex-wrap gap-3.25 pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-white before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5 xl:flex-nowrap">
                <StatsCard notes={notes} />
                <Search search={search} setSearch={setSearch} />
              </div>

              <NotesGrid tab={tab} search={search} notes={notes} onDelete={deleteNote} onEdit={startEdit} />
            </section>
          </div>
        } />

        <Route path="/:id" element={<DetailPage notes={notes} loading={loading} onDelete={deleteNote} onEdit={startEdit} />} />
      </Routes>
    </main>
  )
}

export default App