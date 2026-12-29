import { useState, type FormEvent } from "react";
import { Bell, Check, ChevronDown, CircleUserRound, LogOut, PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";
import { errorMessage } from "../../API/api";
import { useAuth } from "../../../store/authStore";

type AuthMode = "login" | "signup" | null;

export default function Header({ sidebarOpen, onToggleSidebar }: { sidebarOpen: boolean; onToggleSidebar: () => void }) {
  const user = useAuth((state) => state.user);
  const restoring = useAuth((state) => state.restoring);
  const login = useAuth((state) => state.login);
  const signup = useAuth((state) => state.signup);
  const logout = useAuth((state) => state.logout);

  const [modelOpen, setModelOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [model, setModel] = useState("LUMIQ 1.0");

  const authenticate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authMode) return;

    setAuthError(null);
    setAuthBusy(true);
    try {
      if (authMode === "signup") await signup(name.trim(), email.trim(), password);
      else await login(email.trim(), password);

      setPassword("");
      setAuthMode(null);
      setProfileOpen(false);
    } catch (error) {
      setAuthError(errorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const displayName = user?.display_name?.trim() || user?.email || "";

  return <header className="workspace-header">
    <div className="header-left">
      <button className="sidebar-toggle" aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"} title={sidebarOpen ? "Hide sidebar" : "Show sidebar"} onClick={onToggleSidebar}>{sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}</button>
      <div className="model-menu-wrap">
        <button className="model-heading" aria-expanded={modelOpen} onClick={() => { setModelOpen((open) => !open); setProfileOpen(false); }}>
          {model}<ChevronDown size={14} className={`model-chevron ${modelOpen ? "open" : ""}`} />
        </button>
        {modelOpen && <div className="header-dropdown model-dropdown">{["LUMIQ 1.0", "LUMIQ 1.0 Fast", "Auto"].map((item) => <button key={item} onClick={() => { setModel(item); setModelOpen(false); }}>{item}{model === item && <Check size={14} />}</button>)}</div>}
      </div>
    </div>
    <div className="header-actions">
      <button aria-label="Notifications" className="notification"><Bell size={16} /></button>
      <div className="profile-menu-wrap">
        <button className={`avatar ${user ? "avatar-authenticated" : "avatar-guest"}`} aria-label="Open profile menu" aria-expanded={profileOpen} onClick={() => { setProfileOpen((open) => !open); setModelOpen(false); }}>
          {user ? <span>{displayName.slice(0, 1).toUpperCase()}</span> : <CircleUserRound size={18} />}
        </button>
        {profileOpen && <div className="header-dropdown profile-dropdown">
          {user ? <>
            <div className="profile-summary"><span className="profile-initial">{displayName.slice(0, 1).toUpperCase()}</span><div><strong>{displayName}</strong><small>{user.email}</small></div></div>
            <div className="dropdown-divider" />
            <button onClick={() => setProfileOpen(false)}><UserRound size={15} />Profile</button>
            <button className="logout-option" onClick={() => { logout(); setProfileOpen(false); }}><LogOut size={15} />Log out</button>
          </> : <>
            <p className="auth-menu-title">Welcome to ChatPilot</p>
            <button className="auth-menu-primary" onClick={() => { setAuthError(null); setAuthMode("login"); setProfileOpen(false); }}>Log in</button>
            <button onClick={() => { setAuthError(null); setAuthMode("signup"); setProfileOpen(false); }}>Create an account</button>
          </>}
        </div>}
      </div>
    </div>

    {!restoring && !user && authMode && <div className="modal-backdrop auth-backdrop">
      <form className="auth-modal" onSubmit={authenticate}>
        <div className="auth-modal-top"><span className="brand-mark auth-brand">◉</span></div>
        <h2>{authMode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p>{authMode === "login" ? "Log in to continue to your workspace." : "Sign up to save your projects and conversations."}</p>
        {authMode === "signup" && <label className="modal-field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" required /></label>}
        <label className="modal-field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
        <label className="modal-field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={authMode === "login" ? "current-password" : "new-password"} required /></label>
        {authError && <p className="auth-error" role="alert">{authError}</p>}
        <button className="primary-action auth-submit" type="submit" disabled={authBusy}>{authBusy ? "Please wait…" : authMode === "login" ? "Log in" : "Create account"}</button>
        <div className="auth-switch">{authMode === "login" ? "Don't have an account?" : "Already have an account?"}<button type="button" onClick={() => { setAuthError(null); setEmail(""); setPassword(""); setName(""); setAuthMode(authMode === "login" ? "signup" : "login"); }}>{authMode === "login" ? "Sign up" : "Log in"}</button></div>
      </form>
    </div>}
  </header>;
}
