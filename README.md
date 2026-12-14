# NoteNest — a little space for big ideas

AI-Assisted Software Development Lab · Program 08: **Two Minds, One AI**

NoteNest is a responsive, collaborative notes application built with React, Express, Socket.IO and persistent SQLite storage. PostgreSQL is supported for deployment. It includes a starter workspace with example notes and a private shareable workspace link.

## Start locally (Windows, macOS or Linux)

Install Node.js **22.13 or newer**. Open this folder in VS Code, then run:

```sh
npm install
npm run dev
```

Open **http://localhost:5173**. The Express API runs on port 3000, proxied by Vite. SQLite data is saved to `data/notes.sqlite`; it survives server restarts. No separate database installation is required. Node 22 may show an experimental SQLite warning; this is expected.

For a production-style local run, stop the dev process and run:

```sh
npm run build
npm start
```

Open **http://localhost:3000**. Do not run both servers on port 3000 simultaneously.

## Features

- Create, view, edit and delete notes through Express REST endpoints.
- Responsive masonry note cards with six colours, pin/unpin, clickable sidebar tag filters, instant search and a modal editor.
- Real-time server notifications for creation, updates and deletion using Socket.IO. Open the same URL in two tabs to see changes without refreshing.
- Markdown edit/preview with headings, lists, tables, checklists and code. Raw HTML and remote images are not rendered; links are displayed as text.
- Export all notes to a `.md` file, or select **PDF** and choose **Save as PDF** in the browser print dialog. Print layout includes all notes, even if a filter is active.
- Private workspace link: choose Share workspace to copy it. The recipient can view and edit the same notes. Keep the link private; this is a bearer capability, not a login system.

## Architecture

```mermaid
flowchart LR
  A[React tab A] -->|HTTP REST| E[Express API]
  B[React tab B] -->|HTTP REST| E
  E --> S[(SQLite or PostgreSQL)]
  E -->|After a successful write| W[Socket.IO workspace room]
  W -->|Change notification| A
  W -->|Change notification| B
```

The frontend requests current data after each notification and reconnect. This is note-level synchronisation, not simultaneous character-by-character collaborative editing; if two people edit the same note concurrently the last successful write wins.

## REST API

Requests must include an `x-workspace` header containing a 20–80 character key (letters, numbers, underscores or hyphens). The UI generates a random 48-character key automatically. For Postman, use a dedicated test key such as `notenest-postman-demo-2026`.

| Method | Path | Success | Error examples |
|---|---|---|---|
| GET | `/notes` | 200 list | 400 invalid workspace |
| POST | `/notes` | 201 created | 400 missing title |
| PUT | `/notes/:id` | 200 updated | 400 invalid input; 404 missing ID |
| DELETE | `/notes/:id` | 204 | 404 missing ID / repeated delete |
| GET | `/health` | 200 status | — |

Sample POST/PUT JSON:

```json
{"title":"Daily routine","content":"# Today\n- Study\n- Exercise","tags":["College"],"colour":"mint","pinned":false}
```

`id` and `createdAt` are generated on the server. Supported colours: `sand`, `mint`, `lavender`, `rose`, `sky`, `plain`. PUT replaces the editable fields; `id` and `createdAt` stay immutable.

## Tests

```sh
npm test
npm run test:integration
```

Unit/storage tests run without npm dependencies on Node 22.13+. Integration tests require dependencies and start their own temporary server with an in-memory database. See `docs/TESTING.md` for manual browser checks and verified/unverified status.

## Deploy to Vercel

Import the repository as a Vite project. Connect a PostgreSQL database to the Vercel project, then redeploy. The API accepts the integration’s `DATABASE_URL` or `POSTGRES_URL`. Set `DATABASE_SSL=true` if your database provider requires it. The frontend build goes to `dist` and Vercel routes `/health` and `/notes` to the API function. Verify `/health` returns `{"status":"ok","sync":"polling"}`, then open the app and confirm the starter notes load. Vercel refreshes notes every five seconds. Local and Render servers use Socket.IO for immediate updates.

Run `npm run dev` for local development, or use `npm run build` followed by `npm start` for a local production build. Vite preview serves the built frontend and needs the NoteNest backend running alongside it.

## Deploy to Render

`render.yaml` provides an optional Render blueprint for a single Node web service and PostgreSQL database. Review the provider's current pricing and service availability before provisioning anything. Alternatively choose a Node hosting provider with a persistent filesystem and set `SQLITE_PATH` to a durable volume. Use one server instance for Socket.IO; multiple instances would require a shared Socket.IO adapter. Build command: `npm install && npm run build`; start command: `npm start`. Set `NODE_ENV=production` and either `DATABASE_URL` or a persistent `SQLITE_PATH`. Set `DATABASE_SSL=true` if required by your database provider, keeping certificate verification enabled. The server uses `PORT` from the host and exposes `/health`.

This is a coursework app, not a hardened multi-tenant product. Do not put sensitive notes in a demo. Public production usage would require quotas, authentication/authorization beyond the private link, abuse controls, backups and monitoring.

## Pair programming submission

See `docs/PAIR-PROGRAMMING.md` and `docs/DEMO.md`. Fill in your actual names, prompts, role switches and observed tests; do not claim tests or student reviews that did not happen. The project was initially generated by AI, not independently reviewed by two students.
