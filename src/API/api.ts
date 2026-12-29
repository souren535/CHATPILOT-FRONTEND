import axios from "axios"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ""
export const TOKEN_KEY = "chatpilot_token"

const api = axios.create({
    baseURL: API_BASE_URL
})

api.interceptors.request.use((config)=> {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

export function logoutAndReload(){
    localStorage.removeItem("chatpilot_chat")
    localStorage.removeItem(TOKEN_KEY)
    
    window.location.reload()
}

api.interceptors.response.use(undefined, (error)=> {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY))logoutAndReload()
    return Promise.reject(error)
})

export function errorMessage(error: unknown): string {
    if(axios.isAxiosError(error)){
        const detail = error.response?.data?.detail

        if (typeof detail === "string") {
            const message = detail
                .replace(/^Internal Server Error\s*:\s*/i, "")
                .replace(/^Not Found\s*:?\s*/i, "")
                .trim()
            if (message) return message
        }
        if (Array.isArray(detail)) {
            const message = detail.map((d) => d.msg).filter(Boolean).join(", ")
            if (message) return message
        }
        if (!error.response) {
            if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
                return "The request took too long. Please try again."
            }
            return "We couldn't reach the server. Check your internet connection and try again."
        }
        if (error.response.status >= 500) {
            return "Something went wrong on our server. Please try again in a moment."
        }
        if (error.response.status === 404) {
            const path = error.config?.url?.split("?")[0]
            if (path?.endsWith("/users/me")) {
                return "Sign-in succeeded, but we couldn't load your profile. Check that the backend provides GET /users/me."
            }
            if (path?.endsWith("/auth/login")) {
                return "The backend couldn't find POST /auth/login. Check the API URL and server routes."
            }
            if (path?.endsWith("/auth/signup")) {
                return "The backend couldn't find POST /auth/signup. Check the API URL and server routes."
            }
            return "The backend couldn't find the requested endpoint. Check the API URL and server routes."
        }
        return "We couldn't complete that request. Please check your details and try again."
    }
    return error instanceof Error ? error.message : "Something went wrong. Please try again."
}

export default api

