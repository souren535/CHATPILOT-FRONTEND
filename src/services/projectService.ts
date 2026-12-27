import type { Project } from "../../types/api";
import api from "../API/api";


export const listProjects = async () => (
    await api.get<Project[]>("/projects")
) .data

export const createProject = async (name: string, description: string) => (
    await api.post<Project>("/projects", {name, description, instractions: description })
).data