import { create } from "zustand"
import { errorMessage } from "../src/API/api"
import type { Conversation } from "../types/api"
import { createConversation, listConversations, listMessages, renameConversation as renameConversationRequest } from "../src/services/conversationService"
import { streamChat } from "../src/services/chatService"
import { analyzeVideo, deleteDocument, uploadDocument, uploadImage } from "../src/services/uploadService"


export type ChatLine = { id: string, role: string, content: string, files?: string[] }
export type Attachment = { key: string, name: string, uploading: boolean, documentId?: string, isImage?: boolean, video?: File }
type ProjectRef = { id: string, name: string }

type ChatStore = {
    conversation: Conversation[]
    conversationTitleOverrides: Record<string, string>
    activeId: string | null
    messages: ChatLine[]
    sending: boolean
    status: string | null
    error: string | null
    project: ProjectRef | null
    files: Attachment[]
    loadConversations: () => Promise<void>
    openConversation: (id: string) => Promise<void>
    newChat: () => void
    attach: (file: File) => Promise<void>
    rename: (id: string, title: string) => Promise<void>
    send: (content: string) => Promise<void>
    addProjectFile: (file: File) => Promise<void>
    removeFile: (key: string) => void
}

const line = (role: string, content: string): ChatLine => ({ id: crypto.randomUUID(), role, content })

export const useChat = create<ChatStore>((set, get) => ({
    conversation: [],
    conversationTitleOverrides: {},
    activeId: null,
    messages: [],
    sending: false,
    error: null,
    status: null,
    project: null,
    files: [],

    loadConversations: async () => {
        try {
            const conversations = await listConversations()
            set((s) => ({
                conversation: conversations.map((item) => ({
                    ...item,
                    title: s.conversationTitleOverrides[item.id] ?? item.title,
                })),
            }))
        } catch (error) {
            { set({ error: errorMessage(error) }) }
        }
    },

    openConversation: async (id) => {
        // Keep the active thread stable while stream callbacks are updating it.
        if (get().sending) return
        set({ activeId: id, messages: [], error: null })
        try {
            const messages = await listMessages(id)
            // Ignore stale responses if the user opened another conversation meanwhile.
            if (get().activeId === id) set({ messages })
        } catch (error) {
            if (get().activeId === id) set({ error: errorMessage(error) })
        }
    },

    newChat: () => {

        if (!get().sending) {
            set({ activeId: null, messages: [], error: null })
        }
    },

    attach: async (file) => {
        if (get().sending) return
        const key = crypto.randomUUID()
        if (file.type.startsWith("video/")) {
            set((s) => ({ error: null, files: [...s.files.filter((f) => !f.video), { key, name: file.name, uploading: false, video: file }] }))
            return
        }
        const isImage = file.type.startsWith("image/")
        set((s) => ({ sending: true, error: null, files: [...s.files, { key, name: file.name, uploading: true, isImage }] }))

        try {
            let id = get().activeId

            if (!id) {
                const conversation = await createConversation(file.name.slice(0, 60), get().project?.id)
                id = conversation.id
                set({ activeId: id })
            }
            const scope = { conversation_id: id }
            const documentId = isImage ? (await uploadImage(file, scope)).document_id : await uploadDocument(file, scope)
            set((s) => ({ files: s.files.map((f) => f.key === key ? { ...f, uploading: false, documentId } : f) }))
        } catch (error) {
            set((s) => ({ error: errorMessage(error), files: s.files.filter((f) => f.key !== key) }))
        } finally {
            set({ sending: false })
            await get().loadConversations()
        }
    },

    removeFile: async (key) => {
        const file = get().files.find((f) => f.key === key)
        if (!file || file.uploading) return
        set((s) => ({ error: null, files: s.files.filter((f) => f.key !== key) }))
        try {
            if (file.documentId) await deleteDocument(file.documentId)
        } catch (e) {
            set((s) => ({ error: errorMessage(e), files: [...s.files, file] }))
        }
    },
    addProjectFile: async (file) => {
        const project = get().project
        if (!project || get().sending) return
        set({ sending: true, error: null, status: `Adding ${file.name} to ${project.name}...` })
        try {
            await uploadDocument(file, { project_id: project.id })
            set({ status: `${file.name} added to project files.` })
        } catch (e) {
            set({ error: errorMessage(e), status: null })
        } finally {
            set({ sending: false })
        }
    },

    rename: async (id, title) => {
        const nextTitle = title.trim()
        if (!nextTitle) return

        try {
            const updated = await renameConversationRequest(id, nextTitle)
            set((s) => ({
                conversation: s.conversation.map((item) => item.id === id ? updated : item),
                conversationTitleOverrides: { ...s.conversationTitleOverrides, [id]: updated.title },
                error: null,
            }))
        } catch (error) {
            set({ error: errorMessage(error) })
        }
    },
    send: async (content) => {
        const text = content.trim()
        if (get().sending || !text) return
        const { activeId, project, files } = get()
        const imageIds = files.flatMap((f) => f.isImage && f.documentId ? [f.documentId] : [])
        const video = files.find((f) => f.video)?.video
        const suggestedTitle = text.slice(0, 60)
        const replyId = crypto.randomUUID()
        let titleUpdate: Promise<void> | undefined
        set((s) => ({
            sending: true,
            error: null,
            files: [],
            messages: [...s.messages, { ...line("user", text), files: files.map((f) => f.name) }, { id: replyId, role: "assistant", content: "" }],

        }))
        try {

            if (video) {
                const id = activeId ?? (await createConversation(suggestedTitle, project?.id)).id
                set({ activeId: id })
                const { answer } = await analyzeVideo(video, text, { conversation_id: id })
                set((s) => ({ messages: s.messages.map((m) => m.id === replyId ? { ...m, content: answer } : m) }))
                return 
            }

            await streamChat({ content: text, conversation_id: activeId ?? undefined, project_id: project?.id, image_document_ids: imageIds }, {
                onStart: (id) => {
                    set((s) => ({
                        activeId: id,
                        ...(activeId ? {} : {
                            conversationTitleOverrides: {
                                ...s.conversationTitleOverrides,
                                [id]: suggestedTitle,
                            },
                        }),
                    }))

                    if (!activeId) {
                        titleUpdate = (async () => {
                            try {
                                const updated = await renameConversationRequest(id, suggestedTitle)
                                set((s) => ({
                                    conversation: s.conversation.map((item) => item.id === id ? updated : item),
                                    conversationTitleOverrides: {
                                        ...s.conversationTitleOverrides,
                                        [id]: updated.title,
                                    },
                                }))
                            } catch (error) {
                                set({ error: errorMessage(error) })
                            }
                        })()
                    }
                },
                onToken: (text) => set((s) => ({
                    messages: s.messages.map((m) => m.id === replyId ? { ...m, content: m.content + text } : m),
                })),
            })

            if (titleUpdate) await titleUpdate
        } catch (error) {

            set((s) => ({
                error: errorMessage(error),
                ...(video ? { files } : {}),
                messages: s.messages.filter((message) => message.id !== replyId || message.content.length > 0),
            }))
        } finally {

            set({ sending: false })
            await get().loadConversations()
        }
    },

}))

