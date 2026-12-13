import { useState } from "react"
import { Routes, Route } from "react-router-dom"
import Header from "./sections/Header"
import Sidebar from "./sections/Sidebar"

const App = () => {
  const [tab, setTab] = useState("All Notes")
  return (
    <main className="min-h-screen pb-20 sm:pb-0 select-none">
      <Header tab={tab} setTab={setTab} />

      <Routes>
        <Route path="/" element={
          <div className="mx-auto grid max-w-400 grid-cols-[345px_minmax(0,1fr)] gap-3.5 p-4.5 max-[850px]:grid-cols-1 max-[850px]:p-2.5 max-[540px]:p-2">
            <Sidebar />
          </div>
        } />
      </Routes>
    </main>
  )
}

export default App