import type { Document as ProjectDocument, Project } from "../../types/api";
import api from "../API/api";

export type ProjectInput = {
    name: string;
    description?: string;
    instructions?: string
}

export const listProjects = async () => (
    await api.get<Project[]>("/projects")
) .data

export const createProject = async (input: ProjectInput) => (
    await api.post<Project>("/projects", input)
).data  

export const getProject = async (id: string) => (
    await api.get<Project>(`/projects/${id}`)
).data

export const updateProject = async(id: string, input: Partial<ProjectInput>) => (
    await api.patch<Project>(`/projects/${id}`, input)
).data

export const deleteProject = async(id: string) => {
    await api.delete(`/projects/${id}`);
};

export const listProjectFiles = async (id: string) => (
    await api.get<ProjectDocument[]>("/uploads/documents", {params: {project_id: id}})
).data;
