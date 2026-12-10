# spec.md: WHAT we are building

## Goal
A simple one-page clinic token system for a small clinic front desk, so patients get fair turn numbers and staff can call the next patient. This version covers one day only.

## Features
- Book a token with a name and a phone number.
- Cancel a token.
- Call the next patient.
- Show all tokens with their status: waiting, called or cancelled.
- Show the current "Now serving" token.
- Show a clear message when an action is refused.
- Keep the data after refreshing the page.

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
  - Name: required and not empty after trimming. Digits are allowed. The name is stored trimmed.
  - Phone: required. Spaces, dashes and brackets are removed; the rest must be digits only and not empty. The phone is stored as a string.
  - The next token number is the highest token number ever issued + 1, including cancelled tokens. There is no separate counter.
- R2: One phone number cannot have two waiting tokens. Phones are compared by digits only, so different formatting does not bypass the rule. After being called or cancelled, the patient can book again.
- R3: The daily limit is 20 patients (the limit can be set). Cancelled tokens do not count; called patients do. When the limit is reached, bookings are refused. Cancelling frees a slot but does not lower the next token number.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R5: "Call next" picks the lowest waiting token number (compared as numbers) and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message in a formal tone.
- R7: The data is still there after refreshing the page. Data is saved by ui.js in localStorage; logic.js never touches the page or storage.
- R8: The system must identify the current date automatically. When a new day starts, the token numbering resets to 1, and the previous day's tokens are no longer included in the active queue

## Edge cases
- Empty or whitespace-only name: refused.
- Phone that is empty after removing spaces, dashes and brackets, or that contains letters: refused.
- Same phone in a different format while a waiting token exists: refused as a duplicate.
- Phone whose token was called or cancelled: may book again.
- Limit reached: booking refused; the message shows the actual limit.
- Cancel a token number that does not exist: refused.
- Cancel a token that is already called or cancelled: refused.
- Call next when nobody is waiting (empty, all cancelled or all called): refused.
- Cancelling creates a gap in token numbers; cancelled numbers are never reused.
- After refresh, numbering continues from the highest ever token, not from 1.
- Corrupt or old saved data: treated as an empty queue, with a visible notice.
- localStorage disabled or full: saving may fail, but the page still works for the session.
- Two tabs or two devices: data is separate or overwritten; not solved in this version.
- Next day: the new day starts automatically with an empty queue and numbering at 1; the previous day's tokens are not in the active queue.
- Very long name or phone input: rejected or limited so the layout stays intact.
- Name and phone are always displayed as text, never as HTML.

## Not included
- Login.
- SMS.
- Multi-device or multi-tab sync.

## Change log
- Version 1: first version
- Version 2: R8 added and updated plan.md and task.md 