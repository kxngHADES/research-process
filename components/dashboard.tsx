"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, Layers, Leaf } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import type { DashboardData } from "@/lib/laundry";
import type { SessionUser } from "@/lib/session-core";
import { getResearchStatusMeta } from "@/lib/research-view";

export function Dashboard({ user }: { user: SessionUser }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/dashboard", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (response.status === 401) { window.location.replace("/login"); return; }
        if (!response.ok) throw new Error("Could not load your research.");
        const result = await response.json() as DashboardData;
        setData(result);
        setError(result.databaseError || "");
      }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [attempt]);
  return <div className="app-frame">
    <SiteHeader user={user}/>
    <main className="dashboard-shell">
      <section className="dashboard-intro">
        <div className="intro-copy">
          <p className="eyebrow"><span className="accent-dot"/> FIELD WORKSPACE</p>
          <h1>Research<br/><span>workspace.</span></h1>
          <p className="intro-description">Your field studies, evidence and findings in one place. Open a research project to continue your work.</p>
          <a className="jump-link" href="#research">View your research <ArrowRight size={17}/></a>
        </div>
        <div className="field-art" aria-hidden="true">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="art-paper art-back"/><div className="art-paper art-front">
            <span className="art-index">FIELD NOTES / 01</span>
            <div className="art-lines"><i/><i/><i/><i/></div>
            <span className="art-seal"><Leaf size={23}/></span>
          </div>
          <span className="art-caption">ASG / RESEARCH ARCHIVE</span>
        </div>
      </section>
      <section id="research" className="research-list">
        <div className="section-heading"><div><p className="eyebrow">01 / PROJECTS</p><h2>Your research</h2></div>
          {data && <span className="count-pill">{data.researches.length} projects</span>}
        </div>
        <p className="section-description">Studies you own or have been added to.</p>
        {error ? <div className="empty-state"><p>{error}</p><button className="jump-link" onClick={() => {setError(""); setAttempt(n => n+1);}}>Try again</button></div>
        : !data ? <div className="empty-state" role="status">Loading your research…</div>
        : data.researches.length === 0 ? <div className="empty-state"><h3>No research yet</h3><p>Projects you own or are added to will appear here.</p></div>
        : <div className="project-grid">{data.researches.map((r, index) =>
          <Link className="project-card" href={"/research/" + encodeURIComponent(r.slug)} key={r.id}>
            <div className="project-top"><span className="eyebrow">STUDY {String(index+1).padStart(2,"0")}</span><ArrowUpRight size={20}/></div>
            <h3>{r.title}</h3><p className="project-summary">{r.summary || r.location || "Research workspace"}</p>
            <div className="project-meta"><span className="status-pill">{getResearchStatusMeta(r.status).label}</span><strong>{r.progress}%</strong></div>
            <div className="project-progress"><span style={{width: Math.max(0, Math.min(100,r.progress)) + "%"}}/></div>
          </Link>)}</div>}
      </section>
      <section id="types" className="capabilities">
        <div className="section-heading"><div><p className="eyebrow">02 / CATALOGUE</p><h2>Capabilities</h2></div><Layers size={23}/></div>
        {data?.types.map(t => <div className="capability-row" key={t.id}><div><h3>{t.name}</h3><p>{t.description}</p></div><span className="count-pill">{t.status}</span></div>)}
      </section>
    </main>
    <footer className="site-footer">ASG STUDIOS <span>Research workspace</span></footer>
  </div>;
}

