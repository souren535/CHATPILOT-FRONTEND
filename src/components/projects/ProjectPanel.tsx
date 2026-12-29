import { useEffect, useState } from "react";
import { useChat } from "../../../store/chatStore";
import type { Document as ProjectDocument, Project } from "../../../types/api";
import { deleteProject, getProject, listProjectFiles, updateProject } from "../../services/projectService";
import { errorMessage } from "../../API/api";
import { deleteDocument, uploadDocument } from "../../services/uploadService";


export default function ProjectPanel({ id, onDeleted }: { id: string; onDeleted: () => void }) {

    const { conversation, openConversation, loadConversations, newChat } = useChat();
    const [project, setProject] = useState<Project | null>(null);
    const [files, setFiles] = useState<ProjectDocument[]>([]);
    const [name, setName] = useState("");
    const [instructions, setInstructions] = useState("");
    const [busy, setBusy] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            getProject(id), listProjectFiles(id)
        ]).then(([p, list]) => {
            setProject(p);
            setName(p.name);
            setInstructions(p.instructions ?? "");
            setFiles(list);
        }).catch((e) => setError(errorMessage(e)))
    }, [id]);

    const run = async (label: string, action: () => Promise<void>) => {
        setBusy(label);
        setError("");
        try {
            await action();
        }
        catch (e) { setError(errorMessage(e)) }
        finally { setBusy(""); }
    };

    const save = () => run("Saving...", async () => {
        setProject(await updateProject(id, { name: name.trim(), instructions }));
    });

    const remove = () => {

        if (!window.confirm("Delete this project, with all its chats and files?")) return;
        void run("Deleteing...", async () => {
            await deleteProject(id);
            newChat();
            await loadConversations();
            onDeleted();
        });
    };

    const addFile = (file: File) => run(`Uploading ${file.name}...`, async () => {
        await uploadDocument(file, { project_id: id })
        setFiles(await listProjectFiles(id));
    });

    const removeFile = (fileId: string) => run("Removing...", async () => {
        await deleteDocument(fileId);
        setFiles((list) => list.filter((f) => f.id !== fileId));
    });

    if (!project) {

        return <p className="py-4 text-sm text-slate-500">
            {
                error || "Loading project..."
            }
        </p>
    }

    return <div className="space-y-5 py-4 text-sm text-slate-600">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <label className="modal-field"><span>Project name</span><input value={name} onChange={(e) => setName(e.target.value)} aria-label="Project name" /></label>
            <label className="modal-field"><span>Instructions</span><textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={4} placeholder="Instructions for this project" /></label>
            <div className="flex items-center gap-3">
                <button type="button" onClick={() => void save()} disabled={!!busy || name.trim().length < 2} className="rounded-lg bg-violet-600 px-3 py-1.5 text-white disabled:opacity-40">Save</button>
                <button type="button" onClick={remove} disabled={!!busy} className="text-red-600">Delete project</button>
                <span>{busy}</span>
            </div>
            {error && <p role="alert" className="text-red-600">{error}</p>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-2 flex justify-between"><strong>Files</strong><label className="cursor-pointer text-violet-600">Add file<input type="file" hidden disabled={!!busy} accept=".pdf,.docx,.txt,.md" onChange={(e) => { const file = e.target.files?.[0]; if (file) void addFile(file); e.target.value = ""; }} /></label></div>
            {files.length ? files.map((f) => <div key={f.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2">
                <span className="truncate">📎 {f.filename}</span><button type="button" onClick={() => void removeFile(f.id)} disabled={!!busy} aria-label={`Remove ${f.filename}`}>✕</button>
            </div>) : <p>No project files yet.</p>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <strong>Chats</strong>
            {conversation.filter((c) => c.project_id === id).map((c) => <button key={c.id} onClick={() => void openConversation(c.id)} className="block w-full border-b border-slate-100 py-2 text-left">{c.title}</button>)}
        </section>
    </div>;

}
