import api from "../API/api";


type Scope = { conversation_id?: string; project_id?: string };

function toFrom(file: File, fields: Record<string, string | undefined>) {
    const form = new FormData()
    form.append("file", file);
    Object.entries(fields).forEach(([Key, value]) => { if (value) form.append(Key, value); })
    return form;
}

export async function uploadDocument(file: File, scope: Scope, signal?: AbortSignal) {

    const { data } = await api.post<{ id: string }>("/uploads/documents", toFrom(file, scope))
    try {
        signal?.throwIfAborted()
        await api.post(`/uploads/documents/${data.id}/process`);
        await api.post(`/uploads/documents/${data.id}/embed`);
    } catch (e) {
        await deleteDocument(data.id);
        throw e
    }
    return data.id
}

export const uploadImage = async (file: File, scope: Scope) => (
    await api.post<{ id: string }>("/uploads/images/", toFrom(file, scope))
).data

export const analyzeVideo = async (file: File, question: string, scope: Scope) => (
    await api.post<{ answer: string }>("/analyze", toFrom(file, { question, ...scope }))
).data

export const deleteDocument = async (id: string) => {
    await api.delete(`/uploads/documents/${id}`);
};