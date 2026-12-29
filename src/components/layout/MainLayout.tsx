import { useState, type ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import type { Project } from "../../pages/ProjectsPage";

interface MainLayoutProps {
  children: ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
  onOpenProject: (project: Project) => void;
}

export default function MainLayout({ children, activePage, setActivePage, onOpenProject }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  return <main className="app-shell">
    <div className="app-frame">
      {sidebarOpen && <Sidebar activePage={activePage} setActivePage={setActivePage} onOpenProject={onOpenProject} onToggleSidebar={() => setSidebarOpen(false)} />}
      <section className="workspace">
        <Header sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((open) => !open)} />
        <div className="workspace-content">{children}</div>
      </section>
    </div>
  </main>;
}
