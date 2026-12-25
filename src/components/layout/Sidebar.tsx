import { useState } from "react";
import { CircleHelp, FolderPlus, MessageCircle, PanelLeftClose, PanelLeftOpen, Plug, Search, Settings, X } from "lucide-react";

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

// Demo chat titles rendered in the Chat History sidebar panel.
const historyGroups = [
  { label: "TODAY", items: ["New chat", "Generate a new insight summary...", "Build predictive model for user d..."] },
  { label: "YESTERDAY", items: ["AI summary: Neural Labs meetin...", "Draft automated report for Q4 a...", "Enhance chatbot tone with adap..."] },
  { label: "PREVIOUS 7 DAYS", items: ["Create performance visualization...", "Optimize UI text for futuristic the...", "Auto-generate project timeline f...", "Review neural response accurac...", "UX feedback integration — Phas..."] },
];

export default function Sidebar({ activePage, setActivePage }: SidebarProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState("");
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
        {activePage === "search" ? <label className="chat-search"><Search size={14} /><input value={chatSearch} onChange={(event) => setChatSearch(event.target.value)} placeholder="Search chats" /></label> : <button className="new-chat" onClick={() => navigate("chat")}><span>＋</span>New Chat</button>}
        <div className="history-list">{historyGroups.map((group) => {
          const items = group.items.filter((item) => item.toLowerCase().includes(chatSearch.toLowerCase()));
          if (!items.length) return null;
          return <section key={group.label} className="history-group"><p>{group.label}</p>{items.map((item) => <button key={item} className={`history-item ${group.label === "TODAY" && item === "New chat" ? "current" : ""}`} onClick={() => navigate("chat")}>{item}</button>)}</section>;
        })}</div>
      </aside>
    </>}
  </>;
}
