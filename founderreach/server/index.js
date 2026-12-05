import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/profile", (_req, res) => {
  res.json(db.prepare("SELECT * FROM profile WHERE id = 1").get());
});

app.put("/api/profile", (req, res) => {
  const { name = "", education = "", skills = "", interests = "", experience = "" } = req.body;
  db.prepare(`UPDATE profile SET name=?, education=?, skills=?, interests=?, experience=? WHERE id=1`)
    .run(name, education, skills, interests, experience);
  res.json(db.prepare("SELECT * FROM profile WHERE id=1").get());
});

function tokens(value) {
  return String(value || "").toLowerCase().split(/[,\\n]/).map(x => x.trim()).filter(Boolean);
}
function scoreStartup(profile, startup) {
  const userTerms = [...tokens(profile.skills), ...tokens(profile.interests)];
  const companyTerms = tokens(startup.sector + "," + startup.description);
  const matches = userTerms.filter(term => companyTerms.some(t => t.includes(term) || term.includes(t)));
  return { score: Math.min(98, matches.length * 22), reasons: matches.slice(0, 3) };
}

app.get("/api/startups", (_req, res) => {
  const profile = db.prepare("SELECT * FROM profile WHERE id=1").get();
  const startups = db.prepare("SELECT * FROM startups ORDER BY name").all();
  res.json(startups.map(s => ({ ...s, ...scoreStartup(profile, s) })).sort((a,b) => b.score-a.score));
});

app.get("/api/startups/:id", (req, res) => {
  const startup = db.prepare("SELECT * FROM startups WHERE id=?").get(req.params.id);
  if (!startup) return res.status(404).json({ error: "Startup not found" });
  const profile = db.prepare("SELECT * FROM profile WHERE id=1").get();
  res.json({ ...startup, ...scoreStartup(profile, startup) });
});

app.post("/api/outreach", (req, res) => {
  const { startup_id, subject, body } = req.body;
  if (!startup_id || !subject?.trim() || !body?.trim()) {
    return res.status(400).json({ error: "Startup, subject and email body are required." });
  }
  const result = db.prepare("INSERT INTO outreach (startup_id, subject, body) VALUES (?, ?, ?)")
    .run(startup_id, subject.trim(), body.trim());
  res.status(201).json(db.prepare("SELECT * FROM outreach WHERE id=?").get(result.lastInsertRowid));
});

app.get("/api/outreach", (_req, res) => {
  res.json(db.prepare(`SELECT outreach.*, startups.name AS startup_name
    FROM outreach JOIN startups ON startups.id=outreach.startup_id
    ORDER BY outreach.created_at DESC`).all());
});

app.patch("/api/outreach/:id", (req, res) => {
  const allowed = ["Draft", "Ready", "Sent", "Replied", "Follow-up"];
  const { status } = req.body;
  if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status." });
  const result = db.prepare("UPDATE outreach SET status=? WHERE id=?").run(status, req.params.id);
  if (!result.changes) return res.status(404).json({ error: "Outreach item not found." });
  res.json(db.prepare("SELECT * FROM outreach WHERE id=?").get(req.params.id));
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`FounderReach API running on http://localhost:${port}`));
