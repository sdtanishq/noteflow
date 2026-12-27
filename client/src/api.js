import axios from "axios"

// Deployed builds use the same address because Vercel forwards /api to Render
const api = axios.create({
    baseURL: import.meta.env.DEV ? "http://localhost:3000" : "",
    withCredentials: true
})

export const errorText = (error, fallback = "Something went wrong") =>
    error.response?.data?.message || fallback

export default api