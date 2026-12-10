# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createClinic({ limit, tokens, savedDate, today })` returns an object with the functions below. All are optional. The normal limit is 20. `tokens` is saved data. When `savedDate` and `today` are both given and differ, `tokens` is ignored and numbering starts at 1 (R8).
- `book({ name, phone })` returns `{ ok: true, token: 1 }`
- `cancel(token)` returns `{ ok: true }`
- `callNext()` returns `{ ok: true, token: 1 }`
- `getTokens()` returns a list like `[{ token: 1, name, phone, status: "waiting" }]`
- Status is "waiting", "called" or "cancelled"
- When something is refused, return `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
Write rules about HOW AI should work, not new features.
-Do not change existing tests just to make the code pass.
-Use clear and meaningful variable and function names.
-Explain which files were changed and what was changed after each task.
-Do not move to the next task until the current task has been checked and approved.
-Do not add features that the client has not requested.
