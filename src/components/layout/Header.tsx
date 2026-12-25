import { useState, type FormEvent } from "react";
import { Bell, Check, ChevronDown, CircleUserRound, LogOut, UserRound, X } from "lucide-react";

type AuthMode = "login" | "signup" | null;

export default function Header() {
  const [modelOpen, setModelOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [model, setModel] = useState("LUMIQ 1.0");

  const authenticate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setUser({ name: name.trim() || email.split("@")[0], email: email.trim() });
    setAuthMode(null);
    setProfileOpen(false);
    setPassword("");
  };

  return <header className="workspace-header">
    <div className="header-left">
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
          {user ? <span>{user.name.slice(0, 1).toUpperCase()}</span> : <CircleUserRound size={18} />}
        </button>
        {profileOpen && <div className="header-dropdown profile-dropdown">
          {user ? <>
            <div className="profile-summary"><span className="profile-initial">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div>
            <div className="dropdown-divider" />
            <button onClick={() => setProfileOpen(false)}><UserRound size={15} />Profile</button>
            <button className="logout-option" onClick={() => { setUser(null); setProfileOpen(false); }}><LogOut size={15} />Log out</button>
          </> : <>
            <p className="auth-menu-title">Welcome to ChatPilot</p>
            <button className="auth-menu-primary" onClick={() => { setAuthMode("login"); setProfileOpen(false); }}>Log in</button>
            <button onClick={() => { setAuthMode("signup"); setProfileOpen(false); }}>Create an account</button>
          </>}
        </div>}
      </div>
    </div>

    {authMode && <div className="modal-backdrop auth-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthMode(null); }}>
      <form className="auth-modal" onSubmit={authenticate}>
        <div className="auth-modal-top"><span className="brand-mark auth-brand">◉</span><button type="button" aria-label="Close" onClick={() => setAuthMode(null)}><X size={17} /></button></div>
        <h2>{authMode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p>{authMode === "login" ? "Log in to continue to your workspace." : "Sign up to save your projects and conversations."}</p>
        {authMode === "signup" && <label className="modal-field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" /></label>}
        <label className="modal-field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
        <label className="modal-field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={authMode === "login" ? "current-password" : "new-password"} required /></label>
        <button className="primary-action auth-submit" type="submit">{authMode === "login" ? "Log in" : "Create account"}</button>
        <div className="auth-switch">{authMode === "login" ? "Don't have an account?" : "Already have an account?"}<button type="button" onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>{authMode === "login" ? "Sign up" : "Log in"}</button></div>
      </form>
    </div>}
  </header>;
}
