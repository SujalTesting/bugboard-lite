# Runbook

## Requirements

- Node.js 22 or newer

## Setup

1. Copy the env file: `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`).


# Runbook — BugBoard Lite

## Local App Start
1. Install dependencies: `npm ci` (or `npm install` on Day 1)
2. Typecheck: `npm run dev`
3. Build: `npm run build`
4. Run: `npm start`
5. Verify: `GET http://127.0.0.1:3000/health` -> `{"status":"ok","service":"bugboard-lite"}`

## Jenkins Local Notes
- Controller runs on `http://localhost:8080`
- Never commit `.jenkins/secrets/` or `.env`

## Checks

- `GET /` returns plain text `bugboard-lite`.
- `GET /health` returns `{"ok":true}`.

## Stop

Press `Ctrl+C` in the terminal running the server.
