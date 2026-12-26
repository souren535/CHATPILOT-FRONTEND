import api from "../API/api";
import type { Conversation, Message } from "../../types/api";


export const listConversations = async (params?: { project_id?: string; search?: string }) => (

    await api.get<Conversation[]>("/conversations", { params })
).data

export const createConversation = async (title?: string, project_id?: string) => (

    await api.post<Conversation>("/conversations", { title, project_id })
).data

export const renameConversation = async (id: string, title: string) =>
    (await api.patch<Conversation>(`/conversations/${id}`, { title })).data
export const deleteConversation = async (id: string) => { await api.delete(`/conversations/${id}`) }
export const listMessages = async (id: string) =>
    (await api.get<Message[]>(`/conversations/${id}/messages`, { params: { limit: 100 } })).data