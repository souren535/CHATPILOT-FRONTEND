import { useState } from "react";
import { ArrowLeft, BookOpen, FolderKanban } from "lucide-react";
import ChatInput from "../components/chat/ChatInput";
import type { Project } from "./ProjectsPage";
import MessageList from "../components/chat/MessageList";
import type { ChatLine } from "../../store/chatStore";

interface ProjectChatPageProps {
  project: Project;
  messages: ChatLine[];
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

  return <div className={`project-workspace ${messages.length ? "project-workspace-active" : ""}`}>
    {!messages.length && <div className="project-breadcrumb"><button onClick={onBack}><ArrowLeft size={15} />Projects</button><span>/</span><strong>{project.name}</strong></div>}
    <div className="project-chat-layout">
      <section className="project-chat-main">
        {!messages.length && <div className="project-chat-title"><span className="project-card-icon"><FolderKanban size={17} /></span><div><h1>{project.name}</h1><p>{project.description || "A focused workspace for this project."}</p></div></div>}
        <div className={`project-thread ${messages.length ? "has-messages" : ""}`}>
          {messages.length ? <MessageList messages={messages} /> : <div className="project-thread-empty"><BookOpen size={22} /><h2>Start a project chat</h2><p>Your conversations here stay organized in <strong>{project.name}</strong> and use its project context.</p></div>}
        </div>
        <div className="project-composer"><ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} /></div>
      </section>
    </div>
  </div>;
}
