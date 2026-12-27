import axios from "axios"

// Deployed builds use the same address because Vercel forwards /api to Render
const api = axios.create({
    baseURL: import.meta.env.DEV ? "http://localhost:3000" : "",
    withCredentials: true
})

const setBusy = busy => document.documentElement.toggleAttribute("data-busy", busy)

api.interceptors.request.use(config => {
    setBusy(true)
    return config
})

api.interceptors.response.use(
    response => {
        setBusy(false)
        return response
    },
    error => {
        setBusy(false)
        return Promise.reject(error)
    }
)

export const errorText = (error, fallback = "Something went wrong") =>
    error.response?.data?.message || fallback

export default api