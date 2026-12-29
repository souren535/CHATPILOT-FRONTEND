import { create } from "zustand"
import { errorMessage } from "../src/API/api"
import type { Conversation } from "../types/api"
import { createConversation, listConversations, listMessages, renameConversation as renameConversationRequest } from "../src/services/conversationService"
import { streamChat } from "../src/services/chatService"
import { analyzeVideo, deleteDocument, uploadDocument, uploadImage } from "../src/services/uploadService"


export type ChatLine = { id: string, role: string, content: string, files?: string[], imageIds?: string[], saved?: boolean }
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
    newChat: (project?: ProjectRef) => void
    attach: (file: File) => Promise<void>
    rename: (id: string, title: string) => Promise<void>
    send: (content: string) => Promise<void>
    addProjectFile: (file: File) => Promise<void>
    removeFile: (key: string) => void
    editMessage: (id: string, content: string) => Promise<void>
}

const line = (role: string, content: string): ChatLine => ({ id: crypto.randomUUID(), role, content })
const uplaods = new Map<string, AbortController>()
const cancelUploads = () => uplaods.forEach((c)=> c.abort())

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
        cancelUploads()
        const projectId = get().conversation.find((c) => c.id === id)?.project_id
        const currentProject = get().project
        const project = projectId ? (currentProject?.id === projectId ? currentProject : { id: projectId, name: "Project" }) : null
        set({ activeId: id, messages: [], files: [], error: null, project })
        try {
            const messages = await listMessages(id)
            // Ignore stale responses if the user opened another conversation meanwhile.
            if (get().activeId === id) set({ messages: messages.map((m)=> ({...m, saved: true})) })
        } catch (error) {
            if (get().activeId === id) set({ error: errorMessage(error) })
        }
    },

    newChat: (project) => {

        if (!get().sending) {
            cancelUploads()
            set({ activeId: null, messages: [], files: [], error: null, project: project ?? null })
        }
    },

    attach: async (file) => {
        if (get().sending || get().files.some((f)=> f.uploading)) return
        const key = crypto.randomUUID()
        if (file.type.startsWith("video/")) {
            set((s) => ({ error: null, files: [...s.files.filter((f) => !f.video), { key, name: file.name, uploading: false, video: file }] }))
            return
        }
        const isImage = file.type.startsWith("image/")
        const controller = new AbortController()
        const {signal} = controller
        uplaods.set(key, controller)
        set((s) => ({ error: null, files: [...s.files, { key, name: file.name, uploading: true, isImage }] }))

        try {
            let id = get().activeId

            if (!id) {
                const conversation = await createConversation(file.name.slice(0, 60), get().project?.id)
                id = conversation.id
                set({ activeId: id })
            }
            const scope = { conversation_id: id }
            const documentId = isImage ? (await uploadImage(file, scope)).id : await uploadDocument(file, scope, signal)
            if (signal.aborted){
                await deleteDocument(documentId)
                return
            }
            set((s) => ({ files: s.files.map((f) => f.key === key ? { ...f, uploading: false, documentId } : f) }))
        } catch (error) {
            if (!signal.aborted) set((s) => ({ error: errorMessage(error), files: s.files.filter((f) => f.key !== key) }))
        } finally {
            uplaods.delete(key)
            await get().loadConversations()
        }
    },

    removeFile: async (key) => {
        const file = get().files.find((f) => f.key === key)
        if (!file) return
        set((s) => ({ error: null, files: s.files.filter((f) => f.key !== key) }))
        if(file.uploading) {
            uplaods.get(key)?.abort()
            return
        }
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
        const { files } = get()
        const typed = content.trim()
        if (get().sending || (!typed && !files.length) || files.some((f) => f.uploading)) return
        const text = typed || (files.some((f) => f.video)
            ? "Summarize this video."
            : `I've attached ${files.map((f) => f.name).join(", ")}.`)
        const { activeId, project } = get()

        const imageIds = files.flatMap((f) => f.isImage && f.documentId ? [f.documentId] : [])
        const video = files.find((f) => f.video)?.video
        const suggestedTitle = text.slice(0, 60)
        const replyId = crypto.randomUUID()
        const userLine: ChatLine = {...line("user", text), files: files.map((f)=> f.name), imageIds}
        let titleUpdate: Promise<void> | undefined
        set((s) => ({
            sending: true,
            error: null,
            files: [],
            messages: [...s.messages, userLine, { id: replyId, role: "assistant", content: "" }],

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
                onStart: (id, userMessageId) => {
                    set((s) => ({
                        messages: s.messages.map((m) => m.id === userLine.id ? { ...m, id: userMessageId, saved: true } : m),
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
    editMessage: async (id, content) => {
        const text = content.trim()
        const {activeId, project, messages, sending} = get()
        const index = messages.findIndex((m)=> m.id === id)
        if (sending || !text || !activeId || index < 0) return

        const edited = {...messages[index], content:text}
        const reply = line("assistant", "")

        set({sending: true, error: null, messages: [...messages.slice(0, index), edited, reply]})

        try {
            await streamChat(
                {content:text, conversation_id: activeId, edit_message_id:id, project_id: project?.id, image_document_ids: edited.imageIds ?? []},
                {
                    onStart: () => {},
                    onToken: (token) => set((s) => ({
                        messages: s.messages.map((m) => m.id === reply.id ? { ...m, content: m.content + token } : m),
                    })),
                },
            )
        } catch (error) {
            const saved = await listMessages(activeId).catch(()=> null) 
            set({ error: errorMessage(error), messages: saved ? saved.map((m)=> ({...m, saved: true})): messages })
        } finally {
            set({ sending: false })
            await get().loadConversations()
        }
    }

}))

export const CHAT_KEY = "chatpilot_chat"

// Remember the open chat whenever it changes
useChat.subscribe((state, previous) => {
    if (state.activeId === previous.activeId) return
    if (state.activeId) localStorage.setItem(CHAT_KEY, state.activeId)
    else localStorage.removeItem(CHAT_KEY)
})

