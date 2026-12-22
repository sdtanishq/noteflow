import axios from "axios"

// Local: talk to the backend directly. Deployed: use the same address, and Vercel forwards /api to Render.
const api = axios.create({
  baseURL: import.meta.env.DEV ? "http://localhost:3000" : "",
  withCredentials: true
})

export default api