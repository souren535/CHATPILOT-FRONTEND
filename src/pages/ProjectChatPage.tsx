import { useState } from "react";
import { ArrowLeft, BookOpen, FolderKanban, Plus, ShieldCheck } from "lucide-react";
import ChatInput from "../components/chat/ChatInput";
import ChatMessages from "../components/chat/ChatMessages";
import GlassCard from "../components/common/GlassCard";
import type { Project } from "./ProjectsPage";

interface ProjectChatPageProps {
  project: Project;
  messages: string[];
  onSend: (message: string) => void;
  onBack: () => void;
}

export default function ProjectChatPage({ project, messages, onSend, onBack }: ProjectChatPageProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("LUMIQ 1.0");
  const submit = () => {
    if (!prompt.trim()) return;
    onSend(prompt.trim());
    setPrompt("");
  };

  return <div className="project-workspace">
    <div className="project-breadcrumb"><button onClick={onBack}><ArrowLeft size={15} />Projects</button><span>/</span><strong>{project.name}</strong></div>
    <div className="project-chat-layout">
      <section className="project-chat-main">
        <div className="project-chat-title"><span className="project-card-icon"><FolderKanban size={17} /></span><div><h1>{project.name}</h1><p>{project.description || "A focused workspace for this project."}</p></div></div>
        <div className={`project-thread ${messages.length ? "has-messages" : ""}`}>
          {messages.length ? <ChatMessages messages={messages} assistantContext={project.description || `I’ll keep this conversation focused on ${project.name}.`} /> : <div className="project-thread-empty"><BookOpen size={22} /><h2>Start a project chat</h2><p>Your conversations here stay organized in <strong>{project.name}</strong> and use its project context.</p></div>}
        </div>
        <div className="project-composer"><ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} /><p><ShieldCheck size={12} />This conversation is scoped to {project.name}</p></div>
      </section>
      <aside className="project-context-column">
        <GlassCard className="context-card"><div className="context-card-header"><div><h2>Project context</h2><p>Used to guide chats in this project</p></div><button aria-label="Add project context"><Plus size={16} /></button></div>
          {project.description ? <div className="context-description">{project.description}</div> : <div className="context-empty"><BookOpen size={18} /><span>Add instructions or reference material for this project.</span><button>Add context</button></div>}
        </GlassCard>
        <GlassCard className="context-note"><ShieldCheck size={17} /><div><strong>Separate project chats</strong><p>Chats started here stay in this project and won’t mix with your general chat history.</p></div></GlassCard>
      </aside>
    </div>
  </div>;
}
