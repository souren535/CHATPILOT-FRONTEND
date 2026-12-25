import { useMemo, useState, type FormEvent } from "react";
import { Check, Code2, Database, FileText, Globe, MessageCircle, Plus, Search, X } from "lucide-react";
import GlassCard from "../components/common/GlassCard";

const catalog = [
  { name: "Google Drive", description: "Search and reference your documents and files.", type: "Connector", icon: FileText, color: "#4285f4" },
  { name: "Slack", description: "Find conversations and keep project updates close.", type: "Connector", icon: MessageCircle, color: "#6c4cf5" },
  { name: "GitHub", description: "Explore repositories, issues, and pull requests.", type: "Connector", icon: Code2, color: "#262631" },
  { name: "Web Search", description: "Bring current information into your conversations.", type: "Connector", icon: Globe, color: "#3987e8" },
  { name: "PostgreSQL", description: "Query data from a connected database using MCP.", type: "MCP Server", icon: Database, color: "#3675a5" },
  { name: "Filesystem", description: "Work with files through a local MCP server.", type: "MCP Server", icon: FileText, color: "#7d5ee7" },
];

interface CustomServer { name: string; url: string }

export default function PluginsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [connected, setConnected] = useState<string[]>([]);
  const [servers, setServers] = useState<CustomServer[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [serverName, setServerName] = useState("");
  const [serverUrl, setServerUrl] = useState("");

  const entries = useMemo(() => [...catalog, ...servers.map((server) => ({ name: server.name, description: server.url, type: "MCP Server", icon: Database, color: "#7d5ee7" }))], [servers]);
  const filteredEntries = entries.filter((item) => (filter === "All" || item.type === filter) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()));
  const addServer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!serverName.trim() || !serverUrl.trim()) return;
    setServers((current) => [...current, { name: serverName.trim(), url: serverUrl.trim() }]);
    setServerName("");
    setServerUrl("");
    setModalOpen(false);
  };

  return <div className="plugins-page">
    <div className="plugins-heading"><div><p className="eyebrow">WORKSPACE</p><h1>Plugins</h1><p>Connect tools and MCP servers to bring more context into your work.</p></div><button className="primary-action" onClick={() => setModalOpen(true)}><Plus size={15} />Add MCP server</button></div>
    <div className="plugins-controls"><label className="projects-search plugin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search connectors and MCP servers" /></label><div className="filter-pills">{["All", "Connector", "MCP Server"].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "active" : ""}>{item === "Connector" ? "Connectors" : item === "MCP Server" ? "MCP servers" : item}</button>)}</div><button className="secondary-action compact-action" onClick={() => setModalOpen(true)}><Plus size={14} />Add</button></div>
    <section className="plugin-section"><div className="plugin-section-heading"><div><h2>{filter === "MCP Server" ? "MCP servers" : filter === "Connector" ? "Connectors" : "Available plugins"}</h2><p>Choose a tool to connect it to your workspace.</p></div><span>{filteredEntries.length} tools</span></div>
      {filteredEntries.length ? <div className="plugin-grid">{filteredEntries.map(({ name, description, type, icon: Icon, color }) => {
        const isConnected = connected.includes(name);
        return <GlassCard key={name} className="plugin-card"><span className="plugin-icon" style={{ color }}><Icon size={19} /></span><div className="plugin-copy"><h3>{name}</h3><p>{description}</p><small>{type}</small></div><button className={`connect-button ${isConnected ? "connected" : ""}`} onClick={() => setConnected((current) => isConnected ? current.filter((item) => item !== name) : [...current, name])}>{isConnected ? <><Check size={13} />Added</> : "Connect"}</button></GlassCard>;
      })}</div> : <div className="plugin-empty">No plugins match your search.</div>}
    </section>
    {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><form className="project-modal" onSubmit={addServer}>
      <div className="modal-heading"><h2>Add MCP server</h2><button type="button" aria-label="Close dialog" onClick={() => setModalOpen(false)}><X size={17} /></button></div>
      <p className="modal-intro">Register a server to make its tools available in your workspace.</p>
      <label className="modal-field"><span>Server name</span><input autoFocus value={serverName} onChange={(event) => setServerName(event.target.value)} placeholder="e.g. Company knowledge base" required /></label>
      <label className="modal-field"><span>Server URL</span><input value={serverUrl} onChange={(event) => setServerUrl(event.target.value)} placeholder="https://your-server.example/mcp" required /></label>
      <div className="modal-actions"><button type="button" className="secondary-action" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-action" type="submit">Add server</button></div>
    </form></div>}
  </div>;
}
