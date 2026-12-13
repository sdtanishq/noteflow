import { useState } from "react"
import Header from "./sections/Header"

const App = () => {
  const [tab, setTab] = useState("All Notes")
  return (
    <main className="min-h-screen pb-20 sm:pb-0 select-none">
      <Header tab={tab} setTab={setTab} />
    </main>
  )
}

export default App