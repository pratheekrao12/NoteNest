# Teacher demonstration — about three minutes

1. Introduce NoteNest: “This is an AI-assisted pair-programming lab. We use Express for the API, React for the interface and Socket.IO for real-time updates.” Explain the actual role switches and show your completed prompt log.
2. Create a note titled `Lab demonstration`, give it a colour and tags, and add Markdown content. Switch from Edit to Preview and show formatted text.
3. Save it, pin it, search for it and filter by tag. Edit the title, and show how the pin puts it above ordinary notes.
4. Open two browser tabs side by side. Create, edit and delete a note in one tab; the second should change without a refresh. Explain that the server broadcasts a notification after a successful database write.
5. Show the Markdown download and PDF print preview (choose Save as PDF). Both include the complete workspace.
6. Show the API routes and tests. Explain how invalid requests are rejected. State the actual test results only after running them.

## Viva questions

- Why use Express? It exposes HTTP routes that handle CRUD and validation.
- Why React? It renders a component-based UI from the current notes and filters.
- Why Socket.IO? It broadcasts change notifications to connected clients instead of requiring a manual refresh.
- Why SQLite? It persists data locally without a separate database server. PostgreSQL is an optional hosted alternative.
- How is unsafe Markdown handled? Raw HTML is skipped, external images and clickable links are disabled, and React renders text rather than injecting HTML.
- How does pair programming with AI work? The prompter requests code, the reviewer tests it, and AI makes changes based on actual feedback. Roles switch at each stage.
