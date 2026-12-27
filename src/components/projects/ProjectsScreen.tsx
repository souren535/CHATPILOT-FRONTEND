import type { Project as ApiProject } from "../../../types/api";
import { useEffect, useState } from "react";
import ProjectsPage, { type Project } from "../../pages/ProjectsPage";
import { errorMessage } from "../../API/api";
import { createProject, listProjects } from "../../services/projectService";
import { useAuth } from "../../../store/authStore";

const toCard = (p: ApiProject): Project => ({id: p.id, name:p.name, description: p.description ?? "", createdAt: new Date(p.created_at).toLocaleDateString() });

const ProjectsScreen = ({onOpen} : {onOpen: (project:Project) => void}) => {
  const user = useAuth((s)=> s.user);
  const [projects, setProjects] = useState<Project[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(()=> {
    if (user) listProjects().then((list) => setProjects(list.map(toCard))).catch((e) => setError(errorMessage(e)));
  }, [user]);
  
  const create = async (name: string, description: string) => {
    try {
        const project = toCard(await createProject(name, description)) ;
        setProjects((list) => [project, ...list]);
    }catch (e) {
        setError(errorMessage(e))
    }
  };

  return <>
    { error && <p className="px-6 text-sm text-red-600">{error}</p> }
    <ProjectsPage projects={projects} onCreate={create} onOpenProject={onOpen} createModalOpen={modalOpen} setCreateModalOpen={setModalOpen}/>
  </>
}

export default ProjectsScreen