import { create } from "zustand"
import type { User } from "../types/api"
import { errorMessage, logoutAndReload, TOKEN_KEY } from "../src/API/api"
import * as authService from "../src/services/authService"
import { useChat } from "./chatStore"
type AuthStore = {
    user: User | null
    restoring: boolean
    restore: () => Promise<void>
    login: (email: string, password: string) => Promise<void>
    signup: (name: string, email: string, password: string) => Promise<void>
    logout: () => void
}

export const useAuth = create<AuthStore>((set) => {
    let restorePromise: Promise<void> | null = null

    const signedIn = (user: User) => {
        set({ user })
        void useChat.getState().loadConversations()
    }

    return {
        user: null,
        restoring: true,
        restore: () => {
            if (restorePromise) return restorePromise

            restorePromise = (async () => {
                try {
                    if (localStorage.getItem(TOKEN_KEY)) {
                        signedIn(await authService.getMe())
                    }
                } catch (error) {
                    errorMessage(error)
                } finally {
                    set({ restoring: false })
                }
            })()

            return restorePromise
        },
        login: async (email, password) => signedIn(await authService.login(email, password)),
        signup: async (name, email, password) => signedIn(await authService.signup(name, email, password)),
        logout: logoutAndReload,
    }
})
