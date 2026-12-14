# Two Minds, One AI — pair programming record

Student 1: ____________________  USN: ____________________

Student 2: ____________________  USN: ____________________

AI assistant: ChatGPT

## Suggested review sequence

| Phase | Prompter | Reviewer | Review target |
|---|---|---|---|
| 1. Notes API | Student 1 | Student 2 | CRUD and invalid inputs |
| 2. React interface | Student 2 | Student 1 | Card layout, filters, pinned notes |
| 3. Live sync | Student 1 | Student 2 | Create/update/delete across tabs |
| 4. Markdown | Student 2 | Student 1 | Preview and raw HTML safety |
| 5. Export | Joint decision | Both | All notes in PDF and Markdown |

Prompter writes prompts only; reviewer reads and runs the generated code and identifies issues. Switch roles as shown. Ask AI to address actual review findings.

## Initial AI instruction (actual)

The user requested a polished implementation of the attached NoteNest lab assignment, then directed the assistant to build the project and defer deployment. This generated the initial source. No student pair review has yet been documented.

## Suggested follow-up prompts (not previously executed by the students)

1. Review the Express API against Program 08. Run CRUD and input validation tests; fix any issues found by the reviewer.
2. Verify the React interface has a variable-height card grid, six colours, pinned notes, clickable tags, live search and a modal editor. Resolve reviewer findings.
3. Test two browser tabs for live create/update/delete notifications, and verify the data survives a server restart.
4. Test Markdown headings, lists, formatting and HTML safety. Fix any unsafe rendering.
5. Verify that both export options include all notes, even when a filter is active; confirm the print PDF is readable.

## Actual prompt log — complete during your pair session

| Date/time | Phase | Prompter | Exact prompt | Review findings | AI change / retest |
|---|---|---|---|---|---|
| | 1 | | | | |
| | 2 | | | | |
| | 3 | | | | |
| | 4 | | | | |
| | 5 | | | | |

## Reflection

- Which AI-generated code needed improvement, and why?
- How did the reviewer discover the problem?
- How did the improved prompt change the result?
- What did each student learn after switching roles?
