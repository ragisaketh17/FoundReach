import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api";
const emptyProfile = { name: "", education: "", skills: "", interests: "", experience: "" };

export default function App() {
  const [profile, setProfile] = useState(emptyProfile);
  const [startups, setStartups] = useState([]);
  const [outreach, setOutreach] = useState([]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [tab, setTab] = useState("Discover");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function request(path, options) {
    const response = await fetch(`${API}${path}`, {
      headers: { "Content-Type": "application/json" }, ...options
    });
    if (!response.ok) throw new Error((await response.json()).error || "Request failed");
    return response.json();
  }
  async function refresh() {
    const [p, s, o] = await Promise.all([request("/profile"), request("/startups"), request("/outreach")]);
    setProfile(p); setStartups(s); setOutreach(o); setLoading(false);
  }
  useEffect(() => { refresh().catch(e => { setNotice(e.message); setLoading(false); }); }, []);

  const stats = useMemo(() => ({
    startups: startups.length, drafts: outreach.filter(x => x.status === "Draft").length,
    active: outreach.filter(x => ["Ready", "Sent", "Follow-up"].includes(x.status)).length
  }), [startups, outreach]);

  async function saveProfile(e) {
    e.preventDefault();
    try { await request("/profile", { method: "PUT", body: JSON.stringify(profile) }); await refresh(); setNotice("Profile saved."); }
    catch (e) { setNotice(e.message); }
  }
  function openStartup(s) {
    setSelected(s);
    const first = profile.name.trim().split(" ")[0] || "there";
    setDraft({
      subject: `Exploring opportunities at ${s.name}`,
      body: `Hi ${s.founder},\\n\\nI'm ${profile.name || "[Your name]"}${profile.education ? `, with a background in ${profile.education}` : ""}. I've been exploring ${s.sector.toLowerCase()} companies and came across ${s.name}.\\n\\nMy experience includes ${profile.skills || "[relevant skills]"}. I would love to learn more about the work your team is doing and whether there may be a suitable opportunity to contribute.\\n\\nWould you be open to a brief conversation?\\n\\nBest,\\n${profile.name || "[Your name]"}`
    });
  }
  async function saveDraft(e) {
    e.preventDefault();
    try {
      await request("/outreach", { method: "POST", body: JSON.stringify({ startup_id: selected.id, ...draft }) });
      await refresh(); setSelected(null); setTab("Outreach"); setNotice("Draft saved. No email was sent.");
    } catch (e) { setNotice(e.message); }
  }
  async function updateStatus(id, status) {
    try { await request(`/outreach/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }); await refresh(); }
    catch (e) { setNotice(e.message); }
  }

  if (loading) return <main className="loading">Loading FounderReach…</main>;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">F</span><span>FounderReach</span></div>
      <p className="side-label">WORKSPACE</p>
      {["Discover", "My profile", "Outreach"].map(item =>
        <button key={item} className={`nav-item ${tab === item ? "active" : ""}`} onClick={() => { setTab(item); setSelected(null); }}>
          <span>{item === "Discover" ? "◈" : item === "My profile" ? "◎" : "↗"}</span>{item}
        </button>)}
      <div className="sidebar-note"><strong>Thoughtful outreach</strong><p>Find teams where your interests and skills could make a difference.</p></div>
      <div className="user-mini"><div className="avatar">{(profile.name || "Y").charAt(0).toUpperCase()}</div><div><strong>{profile.name || "Your profile"}</strong><small>Candidate workspace</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">YOUR CAREER, MORE INTENTIONALLY</span><h1>{selected ? selected.name : tab}</h1></div><span className="local-tag"><i/> Local workspace</span></header>
      {notice && <div className="notice" onClick={() => setNotice("")}>{notice} <button>×</button></div>}

      {tab === "Discover" && !selected && <>
        <section className="welcome"><div><span className="eyebrow light">A BETTER WAY TO REACH OUT</span><h2>Find your next<br/>meaningful connection.</h2><p>Explore startups that connect with your skills, interests and ambitions.</p><button className="light-button" onClick={() => setTab("My profile")}>Complete your profile <span>→</span></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core">F</div><span className="orbit-tag tag-a">Skills</span><span className="orbit-tag tag-b">Interests</span><span className="orbit-tag tag-c">People</span></div></section>
        <div className="section-heading"><div><h2>Startup matches</h2><p>Ranked using a simple, explainable skills and interests match.</p></div><span className="count">{startups.length} COMPANIES</span></div>
        <div className="startup-grid">{startups.map(s => <article className="startup-card" key={s.id}>
          <div className="card-top"><div className="company-avatar">{s.name.charAt(0)}</div><span className="score">{s.score}% match</span></div>
          <h3>{s.name}</h3><div className="sector">{s.sector} <span>·</span> {s.location}</div><p>{s.description}</p>
          <div className="match-reasons">{s.reasons.length ? s.reasons.map(r => <span key={r}>{r}</span>) : <span>Explore this sector</span>}</div>
          <button className="text-button" onClick={() => openStartup(s)}>View profile <span>→</span></button>
          <small className="demo-label">DEMO RECORD · VERIFY SOURCE</small>
        </article>)}</div>
      </>}

      {tab === "Discover" && selected && <section className="detail-panel">
        <button className="back-button" onClick={() => setSelected(null)}>← Back to matches</button>
        <div className="detail-head"><div className="company-avatar large">{selected.name.charAt(0)}</div><div><span className="eyebrow">{selected.sector} · {selected.location}</span><h2>{selected.name}</h2><a href={selected.website} target="_blank" rel="noreferrer">{selected.website}</a></div><span className="score">{selected.score}% match</span></div>
        <h3>About the startup</h3><p>{selected.description}</p><p><strong>Founder/contact:</strong> {selected.founder}</p><p className="source-line">Source: {selected.source}</p>
        <form className="draft-form" onSubmit={saveDraft}><div className="section-heading"><div><h2>Personalised email draft</h2><p>Review and edit every detail before saving.</p></div></div>
          <label>Subject<input value={draft.subject} onChange={e => setDraft({...draft, subject:e.target.value})} required/></label>
          <label>Email body<textarea rows="10" value={draft.body} onChange={e => setDraft({...draft, body:e.target.value})} required/></label>
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setSelected(null)}>Cancel</button><button className="primary-button">Save draft</button></div>
          <p className="safe-note">This saves a draft only. The app does not send emails.</p>
        </form>
      </section>}

      {tab === "My profile" && <section className="form-panel"><div className="section-heading"><div><h2>Tell us about yourself</h2><p>Your profile powers the matching and email suggestions.</p></div></div>
        <form onSubmit={saveProfile} className="profile-form">
          <label>Full name<input value={profile.name} onChange={e => setProfile({...profile,name:e.target.value})} placeholder="Your name"/></label>
          <label>Education<input value={profile.education} onChange={e => setProfile({...profile,education:e.target.value})} placeholder="e.g. B.Tech in Computer Science"/></label>
          <label>Skills <small>Separate items with commas</small><textarea rows="3" value={profile.skills} onChange={e => setProfile({...profile,skills:e.target.value})} placeholder="React, JavaScript, Python, SQL"/></label>
          <label>Interests <small>Separate items with commas</small><textarea rows="3" value={profile.interests} onChange={e => setProfile({...profile,interests:e.target.value})} placeholder="AI, SaaS, healthcare, agritech"/></label>
          <label>Experience and projects<textarea rows="4" value={profile.experience} onChange={e => setProfile({...profile,experience:e.target.value})} placeholder="Describe your experience and projects in a few sentences."/></label>
          <button className="primary-button">Save profile</button>
        </form>
      </section>}

      {tab === "Outreach" && <section><div className="section-heading"><div><h2>Your outreach</h2><p>Keep track of drafts and conversations.</p></div></div>
        <div className="stats-row"><div className="stat-card"><small>STARTUPS</small><strong>{stats.startups}</strong></div><div className="stat-card"><small>DRAFTS</small><strong>{stats.drafts}</strong></div><div className="stat-card"><small>IN PROGRESS</small><strong>{stats.active}</strong></div></div>
        <div className="outreach-list">{outreach.length === 0 ? <div className="empty-state"><div>↗</div><h3>No outreach drafts yet</h3><p>Discover a startup and create your first personalised draft.</p><button className="primary-button" onClick={() => setTab("Discover")}>Explore startups</button></div> : outreach.map(item => <article className="outreach-row" key={item.id}><div><strong>{item.startup_name}</strong><p>{item.subject}</p><small>{new Date(item.created_at + "Z").toLocaleString()}</small></div><select value={item.status} onChange={e => updateStatus(item.id,e.target.value)}>{["Draft","Ready","Sent","Replied","Follow-up"].map(x => <option key={x}>{x}</option>)}</select></article>)}</div>
      </section>}
      <footer>FounderReach <span>·</span> Built for thoughtful connections <span>·</span> Demo MVP</footer>
    </main>
  </div>;
}
