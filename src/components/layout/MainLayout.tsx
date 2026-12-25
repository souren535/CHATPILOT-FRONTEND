import type { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

export default function MainLayout({ children, activePage, setActivePage }: MainLayoutProps) {
  return <main className="app-shell">
    <div className="app-frame">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <section className="workspace">
        <Header />
        <div className="workspace-content">{children}</div>
      </section>
    </div>
  </main>;
}
