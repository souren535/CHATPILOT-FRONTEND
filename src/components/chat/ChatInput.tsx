import { ArrowUp, Globe, Paperclip } from "lucide-react";

interface ChatInputProps {
  prompt: string;
  setPrompt: (value: string) => void;
  submit: () => void;
  model: string;
  setModel: (value: string) => void;
}

export default function ChatInput({ prompt, setPrompt, submit, model, setModel }: ChatInputProps) {
  return <div className="rounded-2xl border border-white bg-white/95 p-3 shadow-[0_10px_35px_rgba(71,57,130,0.07)] ring-1 ring-violet-100/60">
    <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder="Ask Anything..." rows={1} className="max-h-32 min-h-8 w-full resize-y bg-transparent px-1.5 py-1 text-[13px] text-slate-800 outline-none placeholder:text-slate-400" />
    <div className="flex items-center justify-between pt-1">
      <select value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 outline-none"><option>LUMIQ 1.0</option><option>LUMIQ 1.0 Fast</option><option>Auto</option></select>
      <div className="flex items-center gap-1"><button aria-label="Search the web" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Globe size={16} /></button><button aria-label="Attach file" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Paperclip size={16} /></button><button onClick={submit} aria-label="Send message" className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white shadow-md shadow-violet-200 transition hover:bg-violet-700"><ArrowUp size={17} /></button></div>
    </div>
  </div>;
}
