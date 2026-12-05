import Database from "better-sqlite3";

const db = new Database("founderreach.db");
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL DEFAULT '',
  education TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '',
  interests TEXT NOT NULL DEFAULT '',
  experience TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS startups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sector TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  website TEXT NOT NULL,
  founder TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Demo seed data — verify before use'
);
CREATE TABLE IF NOT EXISTS outreach (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  startup_id INTEGER NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(startup_id) REFERENCES startups(id)
);
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM startups").get().n;
if (count === 0) {
  const insert = db.prepare(`INSERT INTO startups
    (name, sector, description, location, website, founder) VALUES (?, ?, ?, ?, ?, ?)`);
  const seed = [
    ["AgriPilot Demo", "Agritech", "A demo profile for a startup working on farm advisory tools.", "Hyderabad", "https://example.com", "Founder name to verify"],
    ["HealthStack Demo", "Healthtech", "A demo profile for digital health workflow software.", "Bengaluru", "https://example.com", "Founder name to verify"],
    ["FinCraft Demo", "Fintech", "A demo profile for financial tools for small businesses.", "Mumbai", "https://example.com", "Founder name to verify"],
    ["LearnLoop Demo", "Edtech", "A demo profile for personalised learning products.", "Pune", "https://example.com", "Founder name to verify"],
    ["BuildOps Demo", "SaaS", "A demo profile for operations software for growing teams.", "Delhi NCR", "https://example.com", "Founder name to verify"]
  ];
  const tx = db.transaction(rows => rows.forEach(row => insert.run(...row)));
  tx(seed);
}
db.prepare("INSERT OR IGNORE INTO profile (id) VALUES (1)").run();

export default db;
