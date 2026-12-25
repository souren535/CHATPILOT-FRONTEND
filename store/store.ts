import {create} from "zustand"
import api from "../src/API/api"

type McpServer = {
    id: string
    name: string
}

type Store = {
    servers: McpServer[]
    loading: boolean
    error: string | null
    fetchServers: () => Promise<void>
}

const useStore = create<Store>((set)=>({
    servers: [],
    loading: false,
    error: null,

    fetchServers: async () => {
        set({loading: true, error: null})
        
        try {

            const response = await api.get<McpServer[]>("/mcp/servers")
            set({ servers: response.data, loading: false })
        }catch (error){
            set({
                 error: error instanceof Error ? error.message : "Something went wrong",
                 loading: false,
            })
        }
    }
}))

export default useStore
