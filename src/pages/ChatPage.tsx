import WelcomeScreen from "../components/chat/WelcomeScreen";
import ChatInput from "../components/chat/ChatInput";
import ChatMessages from "../components/chat/ChatMessages";

interface ChatPageProps {
  prompt: string;
  setPrompt: (value: string) => void;
  sentPrompt: string;
  submit: () => void;
  model: string;
  setModel: (value: string) => void;
}

export default function ChatPage({ prompt, setPrompt, sentPrompt, submit, model, setModel }: ChatPageProps) {
  const chatInput = <ChatInput prompt={prompt} setPrompt={setPrompt} submit={submit} model={model} setModel={setModel} />;

  if (sentPrompt) {
    return <div className="mx-auto flex h-full w-full max-w-3xl flex-col justify-end px-6 pb-8">
      <ChatMessages message={sentPrompt} />
      {chatInput}
    </div>;
  }

  return <div className="mx-auto flex h-full w-full max-w-[1000px] flex-col justify-center px-6 pb-8 pt-10">
    <WelcomeScreen />
    {chatInput}
  </div>;
}
