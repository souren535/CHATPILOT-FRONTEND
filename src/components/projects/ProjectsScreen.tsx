import type { Project as ApiProject } from "../../../types/api";
import { useEffect, useState } from "react";
import ProjectsPage, { type Project } from "../../pages/ProjectsPage";
import { errorMessage } from "../../API/api";
import { createProject, deleteProject, listProjects, updateProject } from "../../services/projectService";
import { useAuth } from "../../../store/authStore";
import { useChat } from "../../../store/chatStore";
import { LoaderCircle } from "lucide-react";

const toCard = (p: ApiProject): Project => ({id: p.id, name:p.name, description: p.description ?? "", createdAt: new Date(p.created_at).toLocaleDateString() });

const ProjectsScreen = ({onOpen} : {onOpen: (project:Project) => void}) => {
  const user = useAuth((s)=> s.user);
  const [projects, setProjects] = useState<Project[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const newChat = useChat((s) => s.newChat);

  useEffect(()=> {
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    listProjects().then((list) => { if (!cancelled) setProjects(list.map(toCard)); }).catch((e) => { if (!cancelled) setError(errorMessage(e)); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);
  
  const create = async (name: string, description: string) => {
    setError("");
    try {
        const project = toCard(await createProject({ name, description, instructions: description }));
        setProjects((list) => [project, ...list]);
    }catch (e) {
        setError(errorMessage(e));
        throw e;
    }
  };

  const update = async (id: string, name: string, description: string) => {
    setError("");
    try {
      const updated = toCard(await updateProject(id, { name, description, instructions: description }));
      setProjects((list) => list.map((project) => project.id === id ? updated : project));
    } catch (e) {
      setError(errorMessage(e));
      throw e;
    }
  };

  const remove = async (project: Project) => {
    setError("");
    try {
      await deleteProject(project.id);
      setProjects((list) => list.filter((item) => item.id !== project.id));
      if (useChat.getState().project?.id === project.id) newChat();
    } catch (e) {
      setError(errorMessage(e));
      throw e;
    }
  };

  return <>
    { error && <p className="px-6 text-sm text-red-600">{error}</p> }
    { loading && <div className="projects-loading"><LoaderCircle size={17} className="animate-spin" />Loading projects...</div> }
    <ProjectsPage projects={projects} onCreate={create} onUpdate={update} onDelete={remove} onOpenProject={onOpen} createModalOpen={modalOpen} setCreateModalOpen={setModalOpen}/>
  </>
}

export default ProjectsScreen
