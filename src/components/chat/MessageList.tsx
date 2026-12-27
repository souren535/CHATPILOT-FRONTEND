import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import GlassCard from "../common/GlassCard";
import type { ChatLine } from "../../../store/chatStore";

const clean = (text: string) => text.replace(/\s*\[S\d+(?:\s*,\s*S\d+)*\]/g, "");

export default function MessageList({ messages }: { messages: ChatLine[] }) {
  return <div className="flex flex-col gap-4 pb-5">
    {messages.map((message) => message.role === "user"
      ? <div key={message.id} className="max-w-[80%] self-end whitespace-pre-wrap rounded-2xl bg-violet-600 px-5 py-3 text-sm text-white">
          {message.files?.map((name) => <div key={name} className="text-xs opacity-80">📎 {name}</div>)}
          {message.content}
        </div>
      : <GlassCard key={message.id} className="max-w-[90%] p-5 text-sm text-slate-700">
          {message.content
            ? <div className="markdown"><Markdown remarkPlugins={[remarkGfm]}>
              {clean(message.content)}
              </Markdown></div>
            : "Thinking..."}
        </GlassCard>)}
  </div>;
}
