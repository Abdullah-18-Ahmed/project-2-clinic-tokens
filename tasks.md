# tasks.md: small steps in order

- [X] Task 1 (R1, R2, R3): In logic.js, add `createClinic`, `book` and `getTokens` with name-required and digits-only phone validation, the digits-only duplicate check, the waiting+called limit, and highest-ever + 1 numbering. Check: T1 to T4 pass.
- [X] Task 2 (R4): In logic.js, add `cancel` so only an existing waiting token can be cancelled and numbers are never reused. Check: T5 and T6 pass.
- [X] Task 3 (R5, R6): In logic.js, add `callNext` to mark the numerically lowest waiting token as called and refuse when nobody is waiting. Check: T7 and T8 pass.
- [X] Task 4 (R6): Finish the formal refusal messages for every error type and make `getTokens` return a copy, not the internal list. Check: each refusal returns `{ ok: false, error }` with the agreed message.
- [X] Task 5 (R7): Build index.html and ui.js with the booking form, cancel, call next, the token list, "Now serving", and text-only rendering of name and phone. Check: the page works by hand and all tests still pass.
- [X] Task 6 (R7): In ui.js, load and save tokens with localStorage, show the notice and empty queue for corrupt data, and disable buttons during an action. Check: refresh keeps data and numbering; bad saved data resets with a notice.
- [X] Task 7 (All): Run a full regression and the edge cases: phone with spaces/dashes/brackets, bad name, rebook after called or cancelled, limit of 20, and number gaps after cancelling. Check: T1 to T8 pass and every manual case behaves as in spec.md.
