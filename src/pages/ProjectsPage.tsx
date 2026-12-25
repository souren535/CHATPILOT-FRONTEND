import { useState, type FormEvent } from "react";
import { ArrowUpRight, FolderKanban, Plus, Search, X } from "lucide-react";
import GlassCard from "../components/common/GlassCard";

export interface Project { id: string; name: string; description: string; createdAt: string }

interface ProjectsPageProps {
  projects: Project[];
  onCreate: (name: string, description: string) => void;
  onOpenProject: (project: Project) => void;
  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;
}

export default function ProjectsPage({ projects, onCreate, onOpenProject, createModalOpen, setCreateModalOpen }: ProjectsPageProps) {
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim());
    setName("");
    setDescription("");
    setCreateModalOpen(false);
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
    {visibleProjects.length ? <div className="projects-grid">{visibleProjects.map((project) => <button key={project.id} onClick={() => onOpenProject(project)} className="project-card-button">
      <GlassCard className="project-card">
        <span className="project-card-icon"><FolderKanban size={17} /></span>
        <span className="project-card-copy"><strong>{project.name}</strong><small>{project.description || "Project workspace"}</small><small className="project-date">Created {project.createdAt}</small></span>
        <ArrowUpRight className="project-card-arrow" size={16} />
      </GlassCard>
    </button>)}</div> : <div className="projects-empty"><div className="empty-icon"><FolderKanban size={22} /></div><h2>{search ? "No matching projects" : "Create your first project"}</h2><p>{search ? "Try a different search." : "Keep conversations, instructions, and reference material together in a focused workspace."}</p>{!search && <button className="primary-action" onClick={() => setCreateModalOpen(true)}><Plus size={15} />Create a project</button>}</div>}

    {createModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateModalOpen(false); }}>
      <form className="project-modal" onSubmit={createProject}>
        <div className="modal-heading"><h2>Create a project</h2><button type="button" aria-label="Close dialog" onClick={() => setCreateModalOpen(false)}><X size={17} /></button></div>
        <label className="modal-field"><span>What are you working on?</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Name your project" required /></label>
        <label className="modal-field"><span>What are you trying to achieve?</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe your project, goals, subject, etc..." rows={4} /></label>
        <p className="modal-note">Chats started in this project stay focused on its context.</p>
        <div className="modal-actions"><button type="button" className="secondary-action" onClick={() => setCreateModalOpen(false)}>Cancel</button><button className="primary-action" type="submit">Create project</button></div>
      </form>
    </div>}
  </div>;
}
