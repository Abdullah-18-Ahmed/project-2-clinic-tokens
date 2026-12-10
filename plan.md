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
- phone is stored as entered (trimmed). Duplicate checks compare digits only.

## Functions
- `createClinic({ limit, tokens })`: limit defaults to 20, tokens defaults to an empty list. Returns the functions below.
- `book({ name, phone })`: follows R1 (validation and numbering), R2 (one waiting token per phone) and R3 (limit). Returns `{ ok: true, token }` or a refusal.
- `cancel(token)`: follows R4. Refuses an unknown token or a token that is not waiting.
- `callNext()`: follows R5 (lowest waiting number, compared as numbers) and R6 (nobody waiting is refused). Returns `{ ok: true, token }`.
- `getTokens()`: returns a copy of the token list in the R7 shape.
- Refusals return `{ ok: false, error }` with these formal messages:
  - Invalid name: "A valid patient name is required. Use letters and spaces only."
  - Invalid phone: "A valid phone number is required. Enter exactly 11 digits (spaces, dashes and brackets are allowed)."
  - Duplicate waiting phone: "This phone number already has a waiting token. A new token cannot be booked until it is called or cancelled."
  - Limit reached: "The daily limit of {limit} patients has been reached. No further bookings can be made today."
  - Token not found: "No token with this number exists."
  - Token not waiting: "Only a waiting token can be cancelled. This token has already been called or cancelled."
  - Nobody waiting: "There is no patient waiting to be called."

## How we will test
- Open tests.html in a browser and check that T1 to T8 pass without changes.
- Manual UI checks: book with valid and invalid name/phone, book a duplicate phone in another format, reach the limit, cancel waiting/called/unknown tokens, call next with and without waiting patients, refresh to confirm data and numbering continue, and load corrupt localStorage to confirm the notice and empty queue.
- Buttons are disabled while an action runs, so a double click cannot book or call twice.
- No installs and no build step.
