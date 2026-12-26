import {create} from "zustand"
import { errorMessage } from "../src/API/api"
import type { Conversation } from "../types/api"
import { createConversation, listConversations, listMessages, renameConversation } from "../src/services/conversationService"
import { streamChat } from "../src/services/chatService"

export type ChatLine = {id: string, role: string, content: string}

type ChatStore = {
    conversation: Conversation[]
    activeId: string | null
    messages: ChatLine[]
    sending: boolean
    error: string | null
    loadConversations: () => Promise<void>
    openConversation: (id: string) => Promise<void>
    newChat: () => Promise<void>
    send: (content: string) => Promise<void>
}

export const useChat = create<ChatStore>((set, get)=>({
    conversation: [],
    activeId: null,
    messages: [],
    sending: false,
    error: null,

    loadConversations: async () => {
        try{
            set(
                {
                    conversation: await listConversations()
                }
            )
        }catch (error){
            {set({error: errorMessage(error)})}
        }
    },

    openConversation: async (id) => {
        set({ activeId: id, messages: [], error: null })
        try {
            const messages = await listMessages(id)
            // Ignore stale responses if the user opened another conversation meanwhile.
            if (get().activeId === id) set({ messages })
        } catch (error) {
            if (get().activeId === id) set({ error: errorMessage(error) })
        }
    },

    newChat: async () => {if (get().sending) return  

          try {
             set({ error: null })

             const conversation = await createConversation("New conversation")

             set((state)=> (
                {
                    conversation: [conversation, ...state.conversation],
                    activeId: conversation.id,
                    messages: [],
                }))
            }catch(error){
                set({error: errorMessage(error)})
            }
    },
       

    send: async (content) => {
        if (get().sending) return
        const {activeId} = get()
        const replyId = crypto.randomUUID()
        set((s)=> ({
            sending : true,
            weeor: null,
            message : [...s.messages, {id: crypto.randomUUID(), role:"user", content}, {id: replyId, role: "assistant", content: ""}],

        }))
        try {

            await streamChat({content, conversation_id: activeId ?? undefined}, {
                onStart: (id) => set({activeId: id}),
                onToken: (text) => set((s)=> ({
                    messages: s.messages.map((m)=> m.id === replyId ? {...m, content: m.content + text}: m),
                })),
            })

            const id = get().activeId
            if (!activeId && id) await renameConversation(id, content.slice(0,60))
        }catch(error) {
           
             set({error: errorMessage(error)})
        }finally {

            set({sending: false})
            await get().loadConversations()
        }
    },
       
}))

