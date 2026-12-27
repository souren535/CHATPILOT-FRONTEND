import { useState, type FormEvent } from "react";
import { CircleHelp, FolderPlus, MessageCircle, PanelLeftClose, PanelLeftOpen, Pencil, Plug, Search, Settings, X } from "lucide-react";
import { useChat } from "../../../store/chatStore";

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

const sidebarItems = [
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "search", label: "Search chats", icon: Search },
  { id: "projects", label: "Projects", icon: FolderPlus },
  { id: "plugins", label: "MCP servers", icon: Plug },
];

export default function Sidebar({ activePage, setActivePage }: SidebarProps) {
  const { conversation, conversationTitleOverrides, activeId, openConversation, newChat, rename } = useChat();
  const [isExpanded, setIsExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const visibleConversations = conversation.map((item) => ({
    id: item.id,
    title: conversationTitleOverrides[item.id] ?? item.title,
  }));
  if (activeId && !visibleConversations.some((item) => item.id === activeId)) {
    visibleConversations.unshift({
      id: activeId,
      title: conversationTitleOverrides[activeId] ?? "New chat",
    });
  }
  const showChatPanel = activePage === "chat" || activePage === "search";

  const navigate = (page: string) => {
    setActivePage(page);
    setMobileOpen(false);
    setIsExpanded(page === "chat" || page === "search");
  };
  const toggleSidebar = () => {
    if (!showChatPanel) return;
    if (window.matchMedia("(max-width: 760px)").matches) setMobileOpen((open) => !open);
    else setIsExpanded((expanded) => !expanded);
  };
  const saveTitle = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (!titleDraft.trim()) return;
    void rename(id, titleDraft).then(() => {
      setEditingId(null);
    });
  };

  return <>
    <aside className="icon-rail">
      <div className="rail-brand-wrap">
        <button className="brand-mark" aria-label="ChatPilot home" onClick={() => navigate("chat")}><span>◉</span></button>
        {showChatPanel && <button className="sidebar-hover-toggle" aria-label={isExpanded ? "Close sidebar" : "Open sidebar"} title={isExpanded ? "Close sidebar" : "Open sidebar"} onClick={toggleSidebar}>{isExpanded ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}</button>}
      </div>
      <div className="rail-rule" />
      <nav className="rail-nav">{sidebarItems.map(({ id, label, icon: Icon }) => <button key={id} title={label} aria-label={label} onClick={() => navigate(id)} className={`rail-button ${(activePage === id || (id === "projects" && activePage === "project-chat")) ? "selected" : ""}`}><Icon size={16} strokeWidth={1.7} /></button>)}</nav>
      <div className="rail-bottom"><button title="Help" aria-label="Help" className="rail-button"><CircleHelp size={16} /></button><button title="Settings" aria-label="Settings" className="rail-button"><Settings size={16} /></button></div>
    </aside>

    {showChatPanel && <>
      {mobileOpen && <button className="sidebar-mobile-backdrop" aria-label="Close sidebar" onClick={() => setMobileOpen(false)} />}
      <aside className={`history-panel ${isExpanded ? "" : "history-collapsed"} ${mobileOpen ? "mobile-visible" : ""}`}>
        <div className="history-heading"><h2>{activePage === "search" ? "Search chats" : "Chat History"}</h2><button className="history-collapse-button" aria-label="Collapse sidebar" onClick={() => setIsExpanded(false)}><PanelLeftClose size={15} /></button><button className="mobile-close" aria-label="Close sidebar" onClick={() => setMobileOpen(false)}><X size={16} /></button></div>
        {activePage === "search" ? <label className="chat-search"><Search size={14} /><input value={chatSearch} onChange={(event) => setChatSearch(event.target.value)} placeholder="Search chats" /></label> : <button className="new-chat" onClick={() => { newChat(); navigate("chat"); }}><span>＋</span>New Chat</button>}
        <div className="history-list">
          {visibleConversations
            .filter((c) => c.title.toLowerCase().includes(chatSearch.toLowerCase()))
            .map((c) => <div key={c.id} className={`history-row ${c.id === activeId ? "current" : ""}`}>
              {editingId === c.id ? <form className="history-rename-form" onSubmit={(event) => saveTitle(event, c.id)}>
                <input autoFocus aria-label="Conversation name" value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setEditingId(null); }} />
                <button type="submit">Save</button>
              </form> : <>
                <button className="history-item" onClick={() => { void openConversation(c.id); navigate("chat"); }}>{c.title}</button>
                <button className="history-edit" aria-label={`Rename ${c.title}`} title="Rename conversation" onClick={() => { setTitleDraft(c.title); setEditingId(c.id); }}><Pencil size={13} /></button>
              </>}
            </div>)}
        </div>
      </aside>
    </>}
  </>;
}
