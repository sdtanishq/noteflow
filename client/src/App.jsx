import { useState } from "react"
import { Route, Routes } from "react-router-dom"
import AuthPage from "./auth/AuthPage"
import DeleteAccount from "./auth/DeleteAccount"
import { ChangeEmail, ResetPassword } from "./auth/LinkPages"
import Message from "./components/Message"
import Modal from "./components/Modal"
import ProfileDialog from "./components/ProfileDialog"
import SharedNote from "./notes/SharedNote"
import HomePage from "./notes/HomePage"
import NoteForm from "./notes/NoteForm"
import NotePage from "./notes/NotePage"
import useNotes from "./notes/useNotes"
import Header from "./components/Header"
import { AboutPage, ContactPage } from "./components/InfoPages"

const App = () => {
    const { notes, user, loading, message, notice, addNote, updateNote, deleteNote, shareNote, togglePin, downloadPdf, logout, requestDelete, saveProfile } = useNotes()
    const [tab, setTab] = useState("All Notes")
    const [search, setSearch] = useState("")
    const [searchOpen, setSearchOpen] = useState(false)
    const [createOpen, setCreateOpen] = useState(false)
    const [editing, setEditing] = useState(null)
    const [profileOpen, setProfileOpen] = useState(false)

    const closeForm = () => {
        setCreateOpen(false)
        setEditing(null)
    }

    const saveNewNote = note => {
        addNote(note)
        closeForm()
    }

    const saveEditedNote = note => {
        updateNote(note)
        closeForm()
    }

    const noteActions = { onDelete: deleteNote, onEdit: setEditing, onShare: shareNote }

    const mainApp = (
        <main className="min-h-screen pb-20 sm:pb-0 select-none">
            <Header notes={notes} tab={tab} setTab={setTab} user={user} onLogout={logout} onDelete={requestDelete} onCreate={() => setCreateOpen(true)} onProfile={() => setProfileOpen(true)} onSearch={() => setSearchOpen(true)} />

            <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 mx-auto w-[min(420px,calc(100%-32px))] rounded-[10px] bg-card sm:bottom-6">
                <Message error={message} notice={notice} />
            </div>

            <Modal open={createOpen || editing !== null} onClose={closeForm} className="w-[calc(100%-16px)] max-w-96 p-4">
                <NoteForm key={editing?._id ?? "new"} note={editing} onCreated={saveNewNote} onUpdated={saveEditedNote} onCancel={closeForm} />
            </Modal>

            <ProfileDialog open={profileOpen} user={user} onClose={() => setProfileOpen(false)} onSaved={saveProfile} />

            <Routes>
                <Route path="/" element={<HomePage notes={notes} tab={tab} search={search} setSearch={setSearch} searchOpen={searchOpen} onCloseSearch={() => setSearchOpen(false)} onCreated={addNote} {...noteActions} />} />
                <Route path="/:id" element={<NotePage notes={notes} loading={loading} onPin={togglePin} onPdf={downloadPdf} {...noteActions} />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
            </Routes>
        </main>
    )

    return (
        <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/shared/:token" element={<SharedNote />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/change-email/:token" element={<ChangeEmail />} />
            <Route path="/delete-account/:token" element={<DeleteAccount />} />
            <Route path="*" element={mainApp} />
        </Routes>
    )
}

export default App