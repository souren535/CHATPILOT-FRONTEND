import { useState, type FormEvent } from "react";
import { ArrowUpRight, FolderKanban, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import GlassCard from "../components/common/GlassCard";

export interface Project { id: string; name: string; description: string; createdAt: string }

interface ProjectsPageProps {
  projects: Project[];
  onCreate: (name: string, description: string) => Promise<void>;
  onUpdate: (id: string, name: string, description: string) => Promise<void>;
  onDelete: (project: Project) => Promise<void>;
  onOpenProject: (project: Project) => void;
  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;
}

export default function ProjectsPage({ projects, onCreate, onUpdate, onDelete, onOpenProject, createModalOpen, setCreateModalOpen }: ProjectsPageProps) {
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const createProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || creating) return;
    setCreating(true);
    try {
      await onCreate(name.trim(), description.trim());
      setName("");
      setDescription("");
      setCreateModalOpen(false);
    } catch {
      // Keep the modal and entered details available so the user can correct or retry.
    } finally {
      setCreating(false);
    }
  };

  const saveProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProject || !editName.trim() || saving) return;
    setSaving(true);
    try {
      await onUpdate(editingProject.id, editName.trim(), editDescription.trim());
      setEditingProject(null);
    } catch {
      // Keep the editor open and let the projects screen show the request error.
    } finally {
      setSaving(false);
    }
  };

  const removeProject = async (project: Project) => {
    if (!window.confirm(`Delete “${project.name}” and its project chats and files?`)) return;
    try {
      await onDelete(project);
      if (editingProject?.id === project.id) setEditingProject(null);
    } catch {
      // Keep the project available when deletion fails.
    }
  };

  const visibleProjects = projects.filter((project) => `${project.name} ${project.description}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="projects-page">
    <div className="projects-toolbar">
      <h1>Projects</h1>
      <div className="projects-toolbar-actions">
        <label className="projects-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects" /></label>
        <button className="primary-action" onClick={() => setCreateModalOpen(true)}><Plus size={15} />New project</button>
      </div>
    </div>
    {visibleProjects.length ? <div className="projects-grid">{visibleProjects.map((project) => <div key={project.id} className="project-card-shell">
      <button onClick={() => onOpenProject(project)} className="project-card-button">
        <GlassCard className="project-card">
          <span className="project-card-icon"><FolderKanban size={17} /></span>
          <span className="project-card-copy"><strong>{project.name}</strong><small>{project.description || "Project workspace"}</small><small className="project-date">Created {project.createdAt}</small></span>
          <ArrowUpRight className="project-card-arrow" size={16} />
        </GlassCard>
      </button>
      <div className="project-card-actions">
        <button type="button" aria-label={`Edit ${project.name}`} title="Edit project" onClick={() => { setEditingProject(project); setEditName(project.name); setEditDescription(project.description); }}><Pencil size={14} /></button>
        <button type="button" aria-label={`Delete ${project.name}`} title="Delete project" onClick={() => void removeProject(project)}><Trash2 size={14} /></button>
      </div>
    </div>)}</div> : <div className="projects-empty"><div className="empty-icon"><FolderKanban size={22} /></div><h2>{search ? "No matching projects" : "Create your first project"}</h2><p>{search ? "Try a different search." : "Keep conversations, instructions, and reference material together in a focused workspace."}</p></div>}

    {createModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateModalOpen(false); }}>
      <form className="project-modal" onSubmit={createProject}>
        <div className="modal-heading"><h2>Create a project</h2><button type="button" aria-label="Close dialog" disabled={creating} onClick={() => setCreateModalOpen(false)}><X size={17} /></button></div>
        <label className="modal-field"><span>What are you working on?</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Name your project" required /></label>
        <label className="modal-field"><span>What are you trying to achieve?</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe your project, goals, subject, etc..." rows={4} /></label>
        <p className="modal-note">Chats started in this project stay focused on its context.</p>
        <div className="modal-actions"><button type="button" className="secondary-action" disabled={creating} onClick={() => setCreateModalOpen(false)}>Cancel</button><button className="primary-action" type="submit" disabled={creating}>{creating ? "Creating..." : "Create project"}</button></div>
      </form>
    </div>}
    {editingProject && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEditingProject(null); }}>
      <form className="project-modal" onSubmit={saveProject}>
        <div className="modal-heading"><h2>Edit project</h2><button type="button" aria-label="Close dialog" disabled={saving} onClick={() => setEditingProject(null)}><X size={17} /></button></div>
        <label className="modal-field"><span>Project name</span><input autoFocus value={editName} onChange={(event) => setEditName(event.target.value)} required /></label>
        <label className="modal-field"><span>Project instructions</span><textarea value={editDescription} onChange={(event) => setEditDescription(event.target.value)} rows={4} /></label>
        <div className="modal-actions"><button type="button" className="secondary-action" disabled={saving} onClick={() => void removeProject(editingProject)}>Delete project</button><button type="button" className="secondary-action" disabled={saving} onClick={() => setEditingProject(null)}>Cancel</button><button className="primary-action" type="submit" disabled={saving || !editName.trim()}>{saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </div>}
  </div>;
}
