// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (R8)

test("T9 (R8) A new day ignores saved tokens and starts at token 1", () => {
  const yesterday = [{ token: 9, name: "Patient 9", phone: "0300-9", status: "waiting" }];
  const c = createClinic({ limit: 3, tokens: yesterday, savedDate: "2026-12-10", today: "2026-12-11" });
  equal(c.getTokens().length, 0, "Active tokens on a new day");
  const r = c.book(p(1)); accepted(r); equal(r.token, 1, "Token");
});

test("T10 (R8) A same-day reload keeps the queue and continues numbering", () => {
  const saved = [{ token: 5, name: "Old", phone: "03001234", status: "cancelled" }];
  const c = createClinic({ limit: 3, tokens: saved, savedDate: "2026-12-11", today: "2026-12-11" });
  equal(c.getTokens().length, 1, "Active tokens on the same day");
  const r = c.book({ name: "New", phone: "03009999" }); accepted(r); equal(r.token, 6, "Token");
});

test("T11 (R8, R3) A new day resets the exact daily limit", () => {
  const yesterday = [
    { token: 1, name: "Yusuf", phone: "03000001", status: "called" },
    { token: 2, name: "Zara", phone: "03000002", status: "waiting" }
  ];
  const c = createClinic({ limit: 2, tokens: yesterday, savedDate: "2026-12-10", today: "2026-12-11" });
  equal(c.getTokens().length, 0, "Queue at the start of the new day");
  accepted(c.book({ name: "Ali", phone: "03000003" }), "First booking of the day");
  accepted(c.book({ name: "Sara", phone: "03000004" }), "Second booking of the day");
  const r = c.book({ name: "Omar", phone: "03000005" });
  refused(r, "Third booking over the limit");
  equal(r.error, "The daily limit of 2 patients has been reached. No further bookings can be made today.", "Message");
});
