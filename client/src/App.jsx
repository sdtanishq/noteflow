import { useEffect, useState } from "react"
import { Routes, Route, useParams } from "react-router-dom"
import api from "./api"
import Header from "./sections/Header"
import Sidebar from "./sections/Sidebar"
import StatsCard from "./sections/StatsCard"
import Search from "./sections/Search"
import NotesGrid from "./sections/NotesGrid"
import NoteDetail from "./components/NoteDetail"

const DetailPage = ({ notes, loading }) => {
  const { id } = useParams();
  const note = notes.find(n => n._id === id);

  if (loading || !note) {
    return (
      <p className="p-10 text-center text-[#8793a7]">
        {loading ? "Loading..." : "Note not found."}
      </p>
    );
  }

  return <NoteDetail note={note} />
}

const App = () => {

  const [tab, setTab] = useState("All Notes");
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/notes")
      .then(res => setNotes(res.data.notes.map(formatNote)))
      .catch(err => console.error(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen pb-20 sm:pb-0 select-none">
      <Header tab={tab} setTab={setTab} />

      <Routes>
        <Route path="/" element={
          <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
            <Sidebar />

            <section className="min-w-0">
              <div className="sticky top-14 z-4 -mt-2 mb-0 flex flex-wrap gap-3.25 pt-2 pb-2 before:absolute before:inset-0 before:-z-10 before:bg-linear-to-b before:from-white before:from-85% before:to-transparent min-[541px]:-mt-2.5 min-[541px]:pt-2.5 min-[541px]:pb-2.5 sm:top-17.5 min-[851px]:-mt-4.5 min-[851px]:pt-4.5 min-[851px]:pb-4.5 xl:flex-nowrap">
                <StatsCard notes={notes} />
                <Search search={search} setSearch={setSearch} />
              </div>

              <NotesGrid tab={tab} search={search} notes={notes} />
            </section>
          </div>
        } />

        <Route path="/:id" element={<DetailPage notes={notes} loading={loading} />} />
      </Routes>
    </main>
  )
}

export default App