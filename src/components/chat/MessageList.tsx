import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import GlassCard from "../common/GlassCard";
import { useState } from "react";
import { useChat, type ChatLine } from "../../../store/chatStore";
import { Pencil } from "lucide-react";

const clean = (text: string) => text.replace(/\s*\[S\d+(?:\s*,\s*S\d+)*\]/g, "");

function UserMessage({ message }: { message: ChatLine }) {
  const editMessage = useChat((s) => s.editMessage);
  const sending = useChat((s) => s.sending);
  const [draft, setDraft] = useState<string | null>(null);

  const save = () => {
    if (!draft?.trim() || sending) return 
    void editMessage(message.id, draft);
    setDraft(null);
  };

  return <div className={`flex flex-col items-end gap-1 self-end ${draft === null ? "max-w-[80%]" : "w-full"}`}>
    {message.files?.map((name) => <div key={name} className="rounded-lg bg-violet-50 px-3 py-1 text-xs text-slate-600">📎 {name}</div>)}
    {draft === null ? <>
      <div className="whitespace-pre-wrap rounded-2xl bg-violet-600 px-5 py-3 text-sm text-white">{message.content}</div>
      {message.saved && <button type="button" aria-label="Edit message" disabled={sending} onClick={() => setDraft(message.content)} className="p-1 text-slate-400 hover:text-violet-600 disabled:opacity-40 justify-end flex"><Pencil size={14} /></button>}
    </> : <div className="w-full rounded-2xl border border-violet-200 bg-white p-3">
      <textarea autoFocus rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full resize-none text-sm outline-none"
        onKeyDown={(e) => {
          if (e.key === "Escape") setDraft(null);
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); save(); }
        }} />
      <div className="flex justify-end gap-2 text-sm">
        <button type="button" onClick={() => setDraft(null)} className="rounded-lg px-3 py-1 text-slate-500">Cancel</button>
        <button type="button" onClick={save} disabled={sending || !draft.trim()} className="rounded-lg bg-violet-600 px-3 py-1 text-white disabled:opacity-40">Save & send</button>
      </div>
    </div>}
  </div>;
}

export default function MessageList({ messages }: { messages: ChatLine[] }) {
  return <div className="flex flex-col gap-4 pb-5">
    {messages.map((message) => message.role === "user"
      ? <UserMessage key={message.id} message={message} />
      : <GlassCard key={message.id} className="max-w-[90%] p-5 text-sm text-slate-700">
          {message.content
            ? <div className="markdown"><Markdown remarkPlugins={[remarkGfm]}>{clean(message.content)}</Markdown></div>
            : "Thinking..."}
        </GlassCard>)}
  </div>;
}
