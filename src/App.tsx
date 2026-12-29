import { useEffect, useState } from "react";
import MainLayout from "./components/layout/MainLayout";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import ChatInput from "./components/chat/ChatInput";
import ProjectsScreen from "./components/projects/ProjectsScreen";
// import McpActivity from "./components/chat/McpActivity";
import { useAuth } from "../store/authStore"
import { CHAT_KEY, useChat } from "../store/chatStore";
import MessageList from "./components/chat/MessageList";
import ProjectChatPage from "./pages/ProjectChatPage";
import type { Project as ProjectCard } from "./pages/ProjectsPage";
function App() {

  const [activePage, setActivePage] = useState("chat");
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("LUMIQ 1.0");
  const [selectedProject, setSelectedProject] = useState<ProjectCard | null>(null);
  const restore = useAuth((state) => state.restore);
  const user = useAuth((state) => state.user);
  const { messages, sending, error, send, attach, files, project, newChat } = useChat();


  useEffect(() => {
    void restore();
  }, [restore]);

  useEffect(() => {
    const id = localStorage.getItem(CHAT_KEY);
    if (!user || !id) return
    void useChat.getState().openConversation(id);
  }, [user]);

  useEffect(() => {
    if (user) void useChat.getState().loadConversations();
  }, [user]);

  const submit = () => {
    // Keep a guest's draft, but don't start a conversation until auth succeeds.
    if (!prompt.trim() || !user || sending || files.some((f) => f.uploading)) return;
    void send(prompt.trim());
    setPrompt("");
  };


  const input = <ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} onAttach={(file) => { void attach(file); }} />;

  const openProjects = () => setActivePage("projects");

  let page;
  if (activePage === "projects") {
    page = <ProjectsScreen onOpen={(p) => { setSelectedProject(p); newChat(p); setActivePage("project-chat"); }} />;
  } else if (activePage === "project-chat" && selectedProject) {
    page = <ProjectChatPage project={selectedProject} messages={messages} onSend={(message) => { void send(message); }} onBack={openProjects} />;
  } else if (messages.length) {
    page = <div className="normal-chat-page flex h-full w-full flex-col pb-8">
      {project && <div className="flex justify-between py-3 text-sm">
        <button className="text-violet-600" onClick={openProjects}>← Projects</button>
        {messages.length > 0 && <button onClick={() => newChat(project)}>New project chat</button>}
      </div>}
      <div className="normal-chat-scroll min-h-0 flex-1 overflow-y-auto pt-4">
        <div className="mx-auto w-full max-w-3xl">
        <MessageList messages={messages} />
        </div>
      </div>
      {error && <p className="pb-2 text-sm text-red-600">{error}</p>}
      <div className="normal-chat-composer mx-auto w-full max-w-3xl px-6">{input}</div>
    </div>;
  } else {
    page = <div className="mx-auto flex h-full w-full max-w-[1000px] flex-col justify-center px-6 pb-8 pt-10">
      <WelcomeScreen />
      {error && <p className="pb-2 text-sm text-red-600">{error}</p>}
      {input}
    </div>;
  }

  return <MainLayout activePage={activePage} setActivePage={setActivePage} onOpenProject={(selected) => { setSelectedProject(selected); newChat(selected); setActivePage("project-chat"); }}>{page}</MainLayout>;
}

export default App;
