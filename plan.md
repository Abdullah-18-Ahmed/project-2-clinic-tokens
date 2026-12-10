# plan.md: HOW we will build it

## Files
- index.html: the page. Form for name and phone, buttons, "Now serving", message area and token list. Links ui.js and logic.js with normal script tags.
- ui.js: reads the buttons, shows tokens and messages, and loads/saves data with localStorage.
- logic.js: the rules only. No page code and no localStorage.
- tests.html, tests.js, test-tool.js: the given tests. Do not change them.

## Data
- Saved in localStorage under the key `clinic.tokens.v1`.
- Shape: a JSON list like `[{ token: 1, name, phone, status: "waiting" }]`.
- status is "waiting", "called" or "cancelled".
- No counter is saved. The next token is the highest saved token + 1, or 1 when empty.
- name is stored trimmed. phone is stored as entered (trimmed). Duplicate checks compare digits only.
- The current local day is saved in localStorage under the key `clinic.date.v1` as `YYYY-MM-DD`.
- On load, if the saved day is missing or is not today, the previous tokens are cleared (the tokens key is overwritten with `[]`), today's date is saved, and numbering starts again at 1. Same-day refreshes keep the saved tokens and continue numbering.

## Functions
- `createClinic({ limit, tokens, savedDate, today })`: limit defaults to 20, tokens defaults to an empty list. When `savedDate` and `today` are both given and differ, `tokens` is ignored and numbering starts at 1 (R8). Returns the functions below.
- `book({ name, phone })`: follows R1 (validation and numbering), R2 (one waiting token per phone) and R3 (limit). Returns `{ ok: true, token }` or a refusal.
- `cancel(token)`: follows R4. Refuses an unknown token or a token that is not waiting.
- `callNext()`: follows R5 (lowest waiting number, compared as numbers) and R6 (nobody waiting is refused). Returns `{ ok: true, token }`.
- `getTokens()`: returns a copy of the token list in the R7 shape.
- R8: `createClinic` applies the day check (ignore saved tokens and start at token 1 on a new day). ui.js reads `clinic.date.v1` and today's local date, passes both in, and clears the saved tokens when the day differs; logic.js still never touches the page or storage.
- Refusals return `{ ok: false, error }` with these formal messages:
  - Invalid name: "A valid patient name is required."
  - Invalid phone: "A valid phone number is required. Use digits only (spaces, dashes and brackets are allowed)."
  - Duplicate waiting phone: "This phone number already has a waiting token. A new token cannot be booked until it is called or cancelled."
  - Limit reached: "The daily limit of {limit} patients has been reached. No further bookings can be made today."
  - Token not found: "No token with this number exists."
  - Token not waiting: "Only a waiting token can be cancelled. This token has already been called or cancelled."
  - Nobody waiting: "There is no patient waiting to be called."

## How we will test
- Open tests.html in a browser and check that T1 to T8 pass without changes.
- Manual UI checks: book with valid and invalid name/phone, book a duplicate phone in another format, reach the limit, cancel waiting/called/unknown tokens, call next with and without waiting patients, refresh to confirm data and numbering continue, and load corrupt localStorage to confirm the notice and empty queue.
- Day-change check: set `clinic.date.v1` to yesterday (or change the system clock) and reload; the queue is empty and the next booking is token 1. A same-day refresh keeps the tokens.
- tests.js now includes the R8 tests T9 to T11: a new day starts empty at token 1, a same-day reload continues numbering, and a new day resets the exact limit.
- Buttons are disabled while an action runs, so a double click cannot book or call twice.
- No installs and no build step.
