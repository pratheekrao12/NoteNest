# Verification and testing

## Verified in the generation environment

`npm test` — 11/11 passed on Node v22.16.0. Tests cover title/tag normalisation, missing title, invalid tags/colour/pinned values, size limits, unique IDs, valid workspace keys, seed data, SQLite CRUD, missing IDs, repeated deletion, workspace isolation, restart persistence and an emptied workspace staying empty.

## Not verified yet

`npm install` failed with EAI_AGAIN resolving registry.npmjs.org in the generation environment. As a result, dependency installation, Vite build, Express HTTP integration, Socket.IO integration, PostgreSQL, browser appearance/interactions and PDF printing have not been executed. No deployment was attempted.

After installing dependencies, run `npm run build` and `npm run test:integration`. Then open the app and record actual results below. Do not mark a test passed until observed.

| Manual check | Expected result | Actual result |
|---|---|---|
| Create note with title, content, tags, colour | New card appears | Pending |
| Edit note | Updated text and colour | Pending |
| Pin/unpin | Card moves between pinned and ordinary sections | Pending |
| Search and tag filter | Only matching notes | Pending |
| Add, edit, delete with two open tabs | Other tab updates without refresh | Pending |
| Disconnect/reconnect | Live status changes, notes refresh | Pending |
| Submit empty title via API | HTTP 400 | Pending |
| PUT nonexistent ID | HTTP 404 | Pending |
| DELETE same ID twice | 204 then 404 | Pending |
| Markdown headings, lists, tables | Correct formatted preview | Pending |
| Type `<script>alert(1)</script>` as note content | No script executes | Pending |
| Markdown export while filtered | All notes in downloaded .md file | Pending |
| PDF export while filtered | Print preview includes all notes | Pending |
| Restart server | Previously saved notes remain | Pending |
| Open private share link in a second browser | Same workspace appears | Pending |
| Open app in a separate browser without share link | Separate workspace | Pending |
| Resize to phone width | No horizontal overflow; menu works | Pending |
