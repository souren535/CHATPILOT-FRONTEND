import { ArrowUp, FileText, Globe, Loader2, Paperclip, X } from "lucide-react";
import { useChat } from "../../../store/chatStore";

interface ChatInputProps {
  prompt: string;
  setPrompt: (value: string) => void;
  submit: () => void;
  model: string;
  setModel: (value: string) => void;
  onAttach?: (file: File) => void;
}

export default function ChatInput({ prompt, setPrompt, submit, model, setModel, onAttach }: ChatInputProps) {
  const files = useChat((s) => s.files)
  const sending = useChat((s) => s.sending)
  const uploading = files.some((f) => f.uploading);
  const removeFile = useChat((s)=> s.removeFile);

  return <div className="rounded-2xl border border-white bg-white/95 p-3 shadow-[0_10px_35px_rgba(71,57,130,0.07)] ring-1 ring-violet-100/60">
    {
      files.map((f) => <>
        <div>
          <div key={f.key} className="flex items-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-3 py-2 text-xs text-slate-700">
            {
              f.uploading ? <Loader2 size={16} className="animate-spin text-violet-600" /> : <FileText size={16} className="text-violet-600" />
            }
            <span className="max-w-48 truncate">{f.name}</span>
            {
              f.uploading && <span className="animate-pulse text-slate-400">Uploading...</span>
            }
            {
              <button type="button" className="text-slate-400 hover:text-red-600" aria-label={`Remove ${f.name}`} onClick={()=> void removeFile(f.key)}><X size={14}/></button>
            }
          </div>
        </div>
      </>)
    }
    <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder="Ask Anything..." rows={1} className="max-h-32 min-h-8 w-full resize-y bg-transparent px-1.5 py-1 text-[13px] text-slate-800 outline-none placeholder:text-slate-400" />
    <div className="flex items-center justify-between pt-1">
      <select value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 outline-none"><option>LUMIQ 1.0</option><option>LUMIQ 1.0 Fast</option><option>Auto</option></select>
      <div className="flex items-center gap-1"><button aria-label="Search the web" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Globe size={16} /></button><label aria-label="Attach file" className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100">
        <Paperclip size={16} />
        <input type="file" hidden accept=".pdf,.docx,.txt,.md,image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
          onChange={(e) => { const file = e.target.files?.[0]; if (file) onAttach?.(file); e.target.value = ""; }} />
      </label><button onClick={submit} disabled={uploading || sending} aria-label={sending ? "Sending message" : "Send message"} className="flex h-8 w-8 disabled:opacity-60 items-center justify-center rounded-xl bg-violet-600 text-white shadow-md shadow-violet-200 transition hover:bg-violet-700">{sending ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={17} />}</button></div>
    </div>
  </div>;
}
