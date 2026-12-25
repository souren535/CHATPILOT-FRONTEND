import GlassCard from "../common/GlassCard";

interface ChatMessagesProps { message?: string; messages?: string[]; assistantContext?: string }

export default function ChatMessages({ message, messages, assistantContext }: ChatMessagesProps) {
  const conversation = messages ?? (message ? [message] : []);
  if (!conversation.length) return null;
  return <div className="flex flex-col gap-5 pb-5">
    {conversation.map((item, index) => <div key={`${index}-${item}`} className="flex flex-col gap-4">
      <div className="max-w-[80%] self-end rounded-2xl bg-violet-600 px-5 py-3 text-sm text-white shadow-lg shadow-violet-200">{item}</div>
      <GlassCard className="max-w-[90%] p-5 text-sm text-slate-500">{assistantContext || "Your research assistant is ready. Connect a model to start a conversation."}</GlassCard>
    </div>)}
  </div>;
}
