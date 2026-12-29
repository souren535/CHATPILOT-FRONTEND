import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, FolderKanban, LoaderCircle, MoreHorizontal, PanelLeftClose, Pencil, Plug, Plus, Search, Trash2 } from "lucide-react";
import { useChat } from "../../../store/chatStore";
import { useAuth } from "../../../store/authStore";
import { deleteProject, listProjects, updateProject } from "../../services/projectService";
import type { Project as ApiProject } from "../../../types/api";
import type { Project } from "../../pages/ProjectsPage";

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  onOpenProject: (project: Project) => void;
  onToggleSidebar: () => void;
}

const toCard = (project: ApiProject): Project => ({
  id: project.id,
  name: project.name,
  description: project.description ?? "",
  createdAt: new Date(project.created_at).toLocaleDateString(),
});

export default function Sidebar({ activePage, setActivePage, onOpenProject, onToggleSidebar }: SidebarProps) {
  const { conversation, conversationTitleOverrides, activeId, openConversation, newChat, rename, project: activeProject } = useChat();
  const user = useAuth((state) => state.user);
  const [projectLoad, setProjectLoad] = useState<{ userId: string; projects: Project[] } | null>(null);
  const [chatSearch, setChatSearch] = useState("");
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [openProjectMenuId, setOpenProjectMenuId] = useState<string | null>(null);
  const [collapsedProjects, setCollapsedProjects] = useState<string[]>([]);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [projectError, setProjectError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void listProjects().then((items) => {
      if (!cancelled) setProjectLoad({ userId: user.id, projects: items.map(toCard) });
    }).catch(() => {
      if (!cancelled) setProjectLoad({ userId: user.id, projects: [] });
    });
    return () => { cancelled = true; };
  }, [user]);

  const projects = user && projectLoad?.userId === user.id ? projectLoad.projects : [];
  const projectsLoading = Boolean(user && projectLoad?.userId !== user.id);

  const visibleConversations = conversation.map((item) => ({
    id: item.id,
    title: conversationTitleOverrides[item.id] ?? item.title,
    projectId: item.project_id,
  }));
  if (activeId && !visibleConversations.some((item) => item.id === activeId)) {
    visibleConversations.unshift({
      id: activeId,
      title: conversationTitleOverrides[activeId] ?? "New chat",
      projectId: activeProject?.id ?? null,
    });
  }

  const navigate = (page: string) => {
    if (page === "chat") newChat();
    setActivePage(page);
  };
  const saveTitle = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (!titleDraft.trim()) return;
    void rename(id, titleDraft).then(() => setEditingId(null));
  };
  const toggleProject = (id: string) => setCollapsedProjects((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const openProjectConversation = (selected: Project, id: string) => {
    onOpenProject(selected);
    void openConversation(id);
  };
  const renameProject = async (item: Project) => {
    const name = window.prompt("Rename project", item.name)?.trim();
    if (!name || name === item.name) return;
    setBusyProjectId(item.id);
    setProjectError("");
    try {
      const updated = toCard(await updateProject(item.id, { name }));
      setProjectLoad((current) => {
        if (!current || current.userId !== user?.id) return current;
        return { userId: current.userId, projects: current.projects.map((projectItem) => projectItem.id === item.id ? updated : projectItem) };
      });
      setOpenProjectMenuId(null);
    } catch {
      setProjectError("Could not rename the project. Try again.");
    } finally {
      setBusyProjectId(null);
    }
  };
  const removeProject = async (item: Project) => {
    if (!window.confirm(`Delete “${item.name}” and its project chats and files?`)) return;
    setBusyProjectId(item.id);
    setProjectError("");
    try {
      await deleteProject(item.id);
      setProjectLoad((current) => {
        if (!current || current.userId !== user?.id) return current;
        return { userId: current.userId, projects: current.projects.filter((projectItem) => projectItem.id !== item.id) };
      });
      if (activeProject?.id === item.id) newChat();
      setOpenProjectMenuId(null);
    } catch {
      setProjectError("Could not delete the project. Try again.");
    } finally {
      setBusyProjectId(null);
    }
  };

  return <aside className="app-sidebar">
    <div className="sidebar-scroll">
      <div className="sidebar-brand"><span className="brand-mark">◉</span><strong>ChatPilot</strong><button aria-label="Hide sidebar" title="Hide sidebar" onClick={onToggleSidebar}><PanelLeftClose size={16} /></button></div>
      <nav className="sidebar-primary-nav" aria-label="Main navigation">
        <button className={"sidebar-nav-item " + (activePage === "chat" ? "active" : "")} onClick={() => navigate("chat")}><Plus size={18} /><span>New</span></button>
        <button className={"sidebar-nav-item " + (activePage === "search" ? "active" : "")} onClick={() => setActivePage("search")}><Search size={18} /><span>Search</span></button>
        <button className={"sidebar-nav-item " + ((activePage === "projects" || activePage === "project-chat") ? "active" : "")} onClick={() => setActivePage("projects")}><FolderKanban size={18} /><span>Projects</span></button>
        <button className={"sidebar-nav-item " + (activePage === "plugins" ? "active" : "")} onClick={() => setActivePage("plugins")}><Plug size={18} /><span>Plugins</span></button>
      </nav>

      <section className="sidebar-section pinned-section">
        <h2 className="sidebar-section-heading">Pinned <ChevronDown size={15} /></h2>
        {projectsLoading && <div className="sidebar-loading"><LoaderCircle size={15} className="animate-spin" />Loading projects…</div>}
        {projectError && <p className="sidebar-project-error" role="alert">{projectError}</p>}
        {projects.map((item) => {
          const projectConversations = visibleConversations.filter((chat) => chat.projectId === item.id && chat.title.toLowerCase().includes(chatSearch.toLowerCase()));
          const selected = activePage === "project-chat" && activeProject?.id === item.id;
          return <div key={item.id} className="sidebar-project-group">
            <div className={"sidebar-project-row " + (selected ? "selected" : "")}>
              <button className="sidebar-project-open" aria-expanded={!collapsedProjects.includes(item.id)} onClick={() => toggleProject(item.id)}><FolderKanban size={17} /><span>{item.name}</span></button>
              <button className="sidebar-project-more" aria-label={"Project options for " + item.name} title="Project options" onClick={() => setOpenProjectMenuId((id) => id === item.id ? null : item.id)}>{busyProjectId === item.id ? <LoaderCircle size={15} className="animate-spin" /> : <MoreHorizontal size={18} />}</button>
              {openProjectMenuId === item.id && <div className="sidebar-project-menu"><button disabled={busyProjectId === item.id} onClick={() => void renameProject(item)}><Pencil size={13} />Rename</button><button disabled={busyProjectId === item.id} onClick={() => void removeProject(item)}><Trash2 size={13} />Delete</button></div>}
            </div>
            {!collapsedProjects.includes(item.id) && projectConversations.map((chat) => <button key={chat.id} className={"sidebar-project-chat " + (chat.id === activeId ? "current" : "")} onClick={() => openProjectConversation(item, chat.id)}><span className="sidebar-chat-dot" />{chat.title}</button>)}
          </div>;
        })}
      </section>

      <section className="sidebar-section chats-section">
        <h2 className="sidebar-section-heading">Chats and tasks <ChevronDown size={15} /><button aria-label="search" title="search" onClick={() => setShowChatSearch((show) => !show)}><Search size={14} /></button></h2>
        {(activePage === "search" || activePage === "project-chat" || showChatSearch) && <label className="chat-search mb-2"><Search size={14} /><input value={chatSearch} onChange={(event) => setChatSearch(event.target.value)} placeholder="Search chats" /></label>}
        {visibleConversations.filter((chat) => !chat.projectId && chat.title.toLowerCase().includes(chatSearch.toLowerCase())).map((chat) => <div key={chat.id} className={"history-row " + (chat.id === activeId ? "current" : "")}>
          {editingId === chat.id ? <form className="history-rename-form" onSubmit={(event) => saveTitle(event, chat.id)}>
            <input autoFocus aria-label="Conversation name" value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setEditingId(null); }} />
            <button type="submit">Save</button>
          </form> : <>
            <button className="history-item" onClick={() => { void openConversation(chat.id); setActivePage("chat"); }}>{chat.title}</button>
            <button className="history-edit" aria-label={"Rename " + chat.title} title="Rename conversation" onClick={() => { setTitleDraft(chat.title); setEditingId(chat.id); }}><Pencil size={13} /></button>
          </>}
        </div>)}
      </section>
    </div>
  </aside>;
}
