import api from "../API/api";

type ChatBody = {
    content: string;
    conversation_id?: string;
    project_id?: string;
    image_document_ids?: string[];
    edit_message_id?: string;
};

type ChatHandlers = {
    onStart: (conversationId: string, userMessageId: string) => void;
    onToken: (text: string) => void;
};

/** Sends a chat request through the shared Axios client and parses its SSE response. */
export async function streamChat(
    body: ChatBody,
    { onStart, onToken }: ChatHandlers,
): Promise<void> {
    const response = await api.post<ReadableStream<Uint8Array<ArrayBuffer>>>("/chat/stream", body, {
        adapter: "fetch",
        responseType: "stream"
    })

    const reader = response.data.pipeThrough(new TextDecoderStream()).getReader()
    let buffer = ""
    let finished = false

    while (true){
        const {value, done} = await reader.read()
        if (done) break
        buffer += value
        const events = buffer.split("\n\n")
        buffer = events.pop() ?? ""
        for (const raw of events) {
            const event = raw.match(/^event: (.*)$/m)?.[1]
            const json = raw.match(/^data: (.*)$/m)?.[1]
            if(!event || !json) continue
            const data = JSON.parse(json)
            if (event === "start") onStart(data.conversation_id, data.user_message_id)
            if(event === "token") onToken(data.content)
            if(event === "done") finished = true
            if(event === "error") throw new Error(data.message)
        }
    }

    if(!finished) throw new Error("The connection closed before the reply finished.")
}


