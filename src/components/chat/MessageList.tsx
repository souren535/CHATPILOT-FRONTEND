import GlassCard from "../common/GlassCard";
import type { ChatLine } from "../../../store/chatStore";

export default function MessageList({ messages }: { messages: ChatLine[] }) {

    return (
        <div className="flex flex-col gap-4 pb-5">
            {
                messages.map((m) => m.role === "user"
                    ? <div key={m.id} className="max-w-[80%] self-end whitespace-pre-wrap rounded-2xl bg-violet-600 px-5 py-3 text-sm text-white">
                        {m.content}
                    </div> : <GlassCard key={m.id} className="max-w-[90%] whitespace-pre-wrap p-5 text-sm text-slate-600">{m.content || "Thinking..."}</GlassCard>
                )
            }
        </div>
    )
}