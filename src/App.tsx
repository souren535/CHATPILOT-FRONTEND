import { useEffect, useState } from "react";
import MainLayout from "./components/layout/MainLayout";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import ChatInput from "./components/chat/ChatInput";
import ChatMessages from "./components/chat/ChatMessages";
import McpActivity from "./components/chat/McpActivity";
import {useAuth} from "../store/authStore"
function App() {
  const [activePage, setActivePage] = useState("chat");
  const [prompt, setPrompt] = useState("");
  const [sentPrompt, setSentPrompt] = useState("");
  const [model, setModel] = useState("LUMIQ 1.0");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const restore = useAuth((state) => state.restore)
  const user = useAuth((state) => state.user)
  useEffect(()=> {
    void restore()
  }, [restore])
  const submit = () => {
    if (!prompt.trim()) return;
    // Keep a guest's draft, but don't start a conversation until auth succeeds.
    if (!user) return;
    setActiveConversationId((currentId) => currentId ?? crypto.randomUUID());
    setSentPrompt(prompt.trim());
    setPrompt("");
  };

  return <MainLayout activePage={activePage} setActivePage={setActivePage}>
    {sentPrompt ? <div className="mx-auto flex h-full w-full max-w-3xl flex-col justify-end px-6 pb-8">
      <ChatMessages message={sentPrompt} />
      <McpActivity conversationId={activeConversationId} />
      <ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} />
    </div> : <div className="mx-auto flex h-full w-full max-w-[1000px] flex-col justify-center px-6 pb-8 pt-10">
      <WelcomeScreen />
      <ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} />

    </div>}
  </MainLayout>;
}

export default App;
