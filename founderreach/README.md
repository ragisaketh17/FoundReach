# FounderReach

A starter MVP for a startup-focused founder outreach tool.

## Stack
- React + Vite frontend
- Node.js + Express backend
- SQLite database (`better-sqlite3`)
- Rule-based matching score (transparent, no paid AI API)

## Requirements
- Node.js 20+
- npm

## Run locally

### 1. Backend
```bash
cd server
npm install
npm run dev
```
The API runs at http://localhost:5000.

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Included
- Add/edit your basic candidate profile
- Browse a seeded sample of Indian startups
- Match score based on overlapping skills and interests
- View startup details
- Generate an editable cold-email draft
- Save drafts and track outreach status

## Important
The included startup records are clearly marked as sample/demo data. Replace them with verified startup and founder information, and record the source and date checked. No real founder emails are included. The app does not send emails; this prevents accidental outreach during the assignment.

## Project structure
```text
founderreach/
  client/
  server/
  README.md
```
