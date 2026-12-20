"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Moon, Sun, Monitor, Menu, X } from "lucide-react";
import type { SessionUser } from "@/lib/session-core";

export function SiteHeader({ user }: { user?: SessionUser }) {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [mode, setMode] = useState<"system" | "light" | "dark">("system");
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function syncTheme() {
      let saved: string | null = null;
      try { saved = localStorage.getItem("asg-theme"); } catch {}
      const theme = saved === "dark" || saved === "light" ? saved : media.matches ? "dark" : "light";
      setMode(saved === "dark" || saved === "light" ? saved : "system");
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      setDark(theme === "dark");
    }
    syncTheme();
    media.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      media.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);
  function changeTheme(value: "system" | "light" | "dark") {
    const theme = value === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : value;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      if (value === "system") localStorage.removeItem("asg-theme");
      else localStorage.setItem("asg-theme", value);
    } catch {}
    setMode(value);
    setDark(theme === "dark");
  }
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) { router.replace("/login"); router.refresh(); }
  }
  return <header className="site-bar">
    <div className="bar-inner">
      <Link href="/" className="brand" aria-label="Research Process home">
        <span className="brand-mark">ASG</span><span>Research Process<small>ASG STUDIOS</small></span>
      </Link>
      {user && <nav className={menu ? "bar-nav open" : "bar-nav"} aria-label="Workspace">
        <Link href="/#research" onClick={() => setMenu(false)}>Research</Link>
        <Link href="/#types" onClick={() => setMenu(false)}>Capabilities</Link>
      </nav>}
      <div className="bar-actions">
        <label className="theme-control">
          {mode === "system" ? <Monitor size={16}/> : dark ? <Moon size={16}/> : <Sun size={16}/>}
          <select aria-label="Color theme" value={mode} onChange={event => changeTheme(event.target.value as typeof mode)}>
            <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </label>
        {user ? <>
          <span className="user-name">{user.username}</span>
          <button className="square-control" onClick={() => void signOut()} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button>
          <button className="square-control mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu}>{menu ? <X size={18}/> : <Menu size={18}/>}</button>
        </> : <Link className="header-link" href="/login">Sign in</Link>}
      </div>
    </div>
  </header>;
}

