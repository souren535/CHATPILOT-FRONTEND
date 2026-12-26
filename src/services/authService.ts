import type { User } from "../../types/api";
import api, { TOKEN_KEY } from "../API/api";

export const getMe = async () => (
    await api.get<User>("/users/me")
).data

export async function login(email: string, password: string) {
    const {data} = await api.post<{access_token: string}>("/auth/login", {
       email, password 

    })
    localStorage.setItem(TOKEN_KEY, data.access_token)
    return getMe()

}

export async function signup(display_name: string, email: string, password: string){
   
      await api.post("/auth/signup", {display_name, email, password})
      return login(email, password)
} 

