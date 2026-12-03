// Pure queue logic. State = one document per clinic per day.
export const CLINIC = { id: "sunrise", name: "Sunrise Clinic", city: "Ahmedabad", doctor: "Dr. Neha Shah" };
const MIN = 60000;
const DEFAULT_AVG = 5; // minutes per patient before we have real data

const SAMPLE = ["Ramesh Patel", "Kavita Desai", "Imran Shaikh", "Meena Joshi", "Harshad Mehta", "Pooja Trivedi",
  "Suresh Iyer", "Farida Bano", "Nilesh Parmar", "Asha Rana", "Jignesh Modi", "Rekha Vyas", "Anil Thakkar",
  "Sneha Pandya", "Vikram Chauhan", "Bhavna Soni", "Mohan Rathod", "Daksha Bhatt", "Kiran Solanki", "Yusuf Kadri",
  "Hetal Shah", "Prakash Nair", "Gita Raval", "Arjun Dave", "Sejal Kapadia", "Rohit Gohil", "Lata Mistry", "Dinesh Barot"];

export const today = (now = Date.now()) => new Date(now + 5.5 * 60 * MIN).toISOString().slice(0, 10); // IST date

// Fictional sample day: 15 seen, #9 skipped, #17 with the doctor, 11 waiting, 4 walk-ins.
export function seed(now = Date.now()) {
  const tokens = SAMPLE.map((name, i) => {
    const n = i + 1;
    const t = { n, name, phone: "98250" + String(10000 + n * 371).slice(-5), status: "waiting", joinedAt: now - (60 - n * 2) * MIN };
    if (n < 17) Object.assign(t, { status: n === 9 ? "skipped" : "done", calledAt: now - (17 - n) * 4.5 * MIN, doneAt: now - (16 - n) * 4.5 * MIN });
    if (n === 17) Object.assign(t, { status: "serving", calledAt: now - 2 * MIN });
    if ([6, 14, 21, 25].includes(n)) Object.assign(t, { phone: "", walkin: true }); // desk walk-ins, no phone
    return t;
  });
  return { _id: CLINIC.id, date: today(now), paused: false, tokens };
}

const serving = (s) => s.tokens.find((t) => t.status === "serving");
const waiting = (s) => s.tokens.filter((t) => t.status === "waiting").sort((a, b) => (a.priority ? -1 : 0) - (b.priority ? -1 : 0) || a.n - b.n);
const finish = (s, now) => { const t = serving(s); if (t) Object.assign(t, { status: "done", doneAt: now }); };
const call = (t, now) => { Object.assign(t, { status: "serving", calledAt: now }); delete t.priority; };

export function avgMinutes(s) {
  // Visits under 1 min are usually mis-taps on "Next", so they do not count.
  const done = s.tokens.filter((t) => t.status === "done" && t.doneAt - t.calledAt >= MIN).slice(-10);
  if (!done.length) return DEFAULT_AVG;
  return Math.max(1, Math.round(done.reduce((a, t) => a + (t.doneAt - t.calledAt), 0) / done.length / MIN));
}

// Returns an error string, or mutates state and returns null.
export function apply(s, action, body = {}, now = Date.now()) {
  if (action === "join" || action === "walkin") {
    const name = String(body.name || "").trim().slice(0, 60);
    const phone = String(body.phone || "").replace(/\D/g, "");
    if (!name) return "Please enter a name";
    if (action === "join" ? !/^\d{10,13}$/.test(phone) : phone && !/^\d{10,13}$/.test(phone)) return "Please enter a valid mobile number";
    const n = (s.tokens.at(-1)?.n || 0) + 1;
    s.tokens.push({ n, name, phone, status: "waiting", joinedAt: now, walkin: action === "walkin" || undefined });
    body.n = n;
    return null;
  }
  if (action === "next") {
    if (s.paused) return "Queue is paused";
    finish(s, now);
    const t = waiting(s)[0];
    if (t) call(t, now);
    return null;
  }
  if (action === "skip") {
    const t = serving(s);
    if (!t) return "No patient is being served";
    t.status = "skipped";
    const nxt = waiting(s)[0];
    if (nxt && !s.paused) call(nxt, now);
    return null;
  }
  if (action === "recall") {
    const t = s.tokens.find((x) => x.n === Number(body.n) && x.status === "skipped");
    if (!t) return "Token not found";
    Object.assign(t, { status: "waiting", priority: true }); // goes to the front of the line
    return null;
  }
  if (action === "pause") { s.paused = !s.paused; return null; }
  return "Unknown action";
}

// What patients and the TV may see: no phone numbers, names only as initials.
export function publicView(s, now = Date.now()) {
  const cur = serving(s);
  const w = waiting(s);
  const avg = avgMinutes(s);
  return {
    clinic: CLINIC, paused: s.paused, avg, current: cur?.n ?? null, calledAt: cur?.calledAt ?? null,
    last: s.tokens.at(-1)?.n ?? 0, waiting: w.map((t) => t.n), skipped: s.tokens.filter((t) => t.status === "skipped").map((t) => t.n), now,
  };
}

export function staffView(s) {
  const by = (st) => s.tokens.filter((t) => t.status === st).length;
  return {
    ...publicView(s), tokens: s.tokens, queue: waiting(s),
    stats: { total: s.tokens.length, seen: by("done"), waiting: by("waiting"), skipped: by("skipped"), walkins: s.tokens.filter((t) => t.walkin).length },
  };
}
