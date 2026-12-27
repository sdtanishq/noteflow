import { useEffect, useState } from "react"

const useMessage = (initial = "") => {
    const [message, setMessage] = useState(initial)

    useEffect(() => {
        if (!message) return
        const timer = setTimeout(() => setMessage(""), 4000)
        return () => clearTimeout(timer)
    }, [message])

    return [message, setMessage]
}

export default useMessage