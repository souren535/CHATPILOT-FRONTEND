import { useEffect, useState } from "react";
import MainLayout from "./components/layout/MainLayout";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import ChatInput from "./components/chat/ChatInput";
// import McpActivity from "./components/chat/McpActivity";
import {useAuth} from "../store/authStore"
import { useChat } from "../store/chatStore";
import MessageList from "./components/chat/MessageList";
function App() {

  const [activePage, setActivePage] = useState("chat");
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("LUMIQ 1.0");
  const restore = useAuth((state) => state.restore);
  const user = useAuth((state) => state.user);
  const { messages, sending, error, send, attach, files } = useChat();


  useEffect(()=> {
    void restore();
  }, [restore]);

  const submit = () => {
    // Keep a guest's draft, but don't start a conversation until auth succeeds.
    if (!prompt.trim() || !user || sending || files.some((f) => f.uploading)) return;
    void send(prompt.trim());
    setPrompt("");
  };

  const  input = <ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} onAttach={(file) => { void attach(file); }} />;

 return <MainLayout activePage={activePage} setActivePage={setActivePage}>
    {messages.length ? <div className="mx-auto flex h-full w-full max-w-3xl flex-col px-6 pb-8">
      <div className="min-h-0 flex-1 overflow-y-auto pt-6">
        <MessageList messages={messages} />
        {/* {!sending && <McpActivity key={activeId} conversationId={activeId} />} */}
      </div>
      {error && <p className="pb-2 text-sm text-red-600">{error}</p>}
      {input}
    </div> : <div className="mx-auto flex h-full w-full max-w-[1000px] flex-col justify-center px-6 pb-8 pt-10">
      <WelcomeScreen />
      {error && <p className="pb-2 text-sm text-red-600">{error}</p>}
      {input}
    </div>}
  </MainLayout>;
}

export default App;
