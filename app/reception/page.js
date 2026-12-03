"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { intl, post, useQueue, waLink } from "@/lib/client";
import { Live, Logo, Num, btn, input } from "@/components/ui";

const ago = (t, now) => `${Math.max(0, Math.round((now - t) / 60000))} min`;
const card = "rounded-[24px] bg-white ring-1 ring-line";

export default function Reception() {
  const [q, connErr, refresh] = useQueue(5000, true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => { QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 320, color: { dark: "#0d1b1a" } }).then(setQr); }, []);

  async function act(action, extra = {}) {
    setBusy(true); setMsg("");
    try { const r = await post("/api/queue", { action, ...extra }); refresh(); return r; }
    catch (e) { setMsg(e.message); if (e.status === 401) location.href = "/login"; }
    finally { setBusy(false); }
  }

  async function walkin(e) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const r = await act("walkin", { name: f.get("name"), phone: f.get("phone") });
    if (r) { form.reset(); setMsg(`Walk-in added as token #${r.n}`); }
  }

  if (!q) return <main className="grid flex-1 place-items-center text-mute">Loading queue…</main>;
  const cur = q.tokens.find((t) => t.n === q.current);
  const skipped = q.tokens.filter((t) => t.status === "skipped");
  const seenPct = q.stats.total ? Math.round((q.stats.seen / q.stats.total) * 100) : 0;

  return (
    <div className="flex-1">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
          <Logo />
          <span className="hidden h-5 w-px bg-line sm:block" />
          <span className="text-sm text-ink-2"><b className="font-semibold text-ink">{q.clinic.name}</b> · {q.clinic.doctor}</span>
          <Live error={connErr} label="Live" className="text-mute" />
          <nav className="flex w-full flex-wrap gap-x-4 gap-y-1 text-sm sm:ml-auto sm:w-auto">
            <Link href="/tv" target="_blank" className="font-medium text-brand hover:underline">TV screen</Link>
            <Link href="/join" target="_blank" className="font-medium text-brand hover:underline">Patient page</Link>
            <button onClick={() => confirm("Reset the demo queue to sample data?") && act("reset")} className="text-mute hover:text-ink">Reset demo</button>
            <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); location.href = "/"; }} className="text-mute hover:text-ink">Log out</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-5">
          <section className={`relative rounded-[28px] bg-night p-6 text-cream sm:p-7 ${q.paused ? "ring-2 ring-sun" : ""}`}>
            {/* ring flashes on a new call without remounting the buttons (keeps keyboard focus) */}
            <span key={q.current} aria-hidden className="called pointer-events-none absolute inset-0 rounded-[28px]" />
            <div className="flex items-center justify-between">
              <h2 className="text-sm text-cream/60">Now serving</h2>
              {q.paused
                ? <span className="rounded-full bg-sun px-3 py-1 text-sm font-semibold text-ink">Queue paused</span>
                : <span className="text-sm text-cream/60">{q.stats.waiting} waiting</span>}
            </div>
            <p className="mt-2 text-[7.5rem] font-bold leading-[0.85] tracking-[-0.06em] sm:text-[9rem]"><Num v={q.current ? `#${q.current}` : "–"} /></p>
            <p className="mt-3 min-h-6 text-cream/80">
              {cur ? <><b className="font-semibold text-cream">{cur.name}</b>{cur.walkin ? " (walk-in)" : ""} · with doctor for {ago(cur.calledAt, q.now)}</> : "No patient with the doctor"}
            </p>
            <button disabled={busy || q.paused || (!q.waiting.length && !cur)} onClick={() => act("next")} className={`${btn} mt-6 w-full bg-sun py-4 text-xl font-semibold text-ink hover:bg-[#f3ab45]`}>
              Next patient{q.waiting[0] ? ` → #${q.waiting[0]}` : ""}
            </button>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button disabled={busy || !cur} onClick={() => act("skip")} className={`${btn} bg-cream/10 hover:bg-cream/15`}>Skip</button>
              <button disabled={busy} onClick={() => act("pause")} className={`${btn} ${q.paused ? "bg-cream text-ink hover:bg-white" : "bg-cream/10 hover:bg-cream/15"}`}>
                {q.paused ? "Resume queue" : "Pause queue"}
              </button>
            </div>
            {(msg || connErr) && <p className="fade-in mt-4 text-sm text-sun" role="status">{msg || connErr}</p>}
          </section>

          <section className={`${card} p-6`}>
            <h2 className="font-semibold tracking-tight">Add walk-in</h2>
            <p className="text-sm text-mute">For patients without a phone, or who prefer the desk.</p>
            <form onSubmit={walkin} className="mt-4 space-y-3">
              <input name="name" required maxLength={60} placeholder="Patient name" className={input} />
              <input name="phone" inputMode="numeric" maxLength={13} placeholder="Mobile (optional)" className={input} />
              <button disabled={busy} className={`${btn} w-full bg-ink text-cream hover:bg-brand-dark`}>Give token #{(q.tokens.at(-1)?.n || 0) + 1}</button>
            </form>
          </section>

          {skipped.length > 0 && (
            <section className={`${card} p-6`}>
              <h2 className="font-semibold tracking-tight">Skipped <span className="font-normal text-mute">· {skipped.length}</span></h2>
              <ul className="mt-2 divide-y divide-line">
                {skipped.map((t) => (
                  <li key={t.n} className="rise flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0 truncate"><b className="num mr-2">#{t.n}</b>{t.name}</span>
                    <button disabled={busy} onClick={() => act("recall", { n: t.n })} className="shrink-0 rounded-xl px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-brand-soft">Recall to front</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-5">
          <section className={`${card} p-5 sm:p-6`}>
            <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-line">
              {[["Seen today", q.stats.seen], ["Waiting", q.stats.waiting], ["Avg per patient", `${q.avg} min`], ["Tokens today", q.stats.total]].map(([k, v]) => (
                <div key={k} className="sm:px-5 sm:first:pl-0">
                  <p className="text-sm text-mute">{k}</p>
                  <p className="mt-1 text-[2rem] font-bold leading-none"><Num v={v} /></p>
                </div>
              ))}
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-paper" role="img" aria-label={`${seenPct}% of today's tokens seen`}>
              <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${seenPct}%` }} />
            </div>
            <p className="mt-2 text-xs text-mute">{seenPct}% of today&apos;s tokens seen · {q.stats.walkins} walk-ins</p>
          </section>

          <section className={card}>
            <h2 className="flex items-center justify-between border-b border-line px-5 py-4 font-semibold tracking-tight sm:px-6">
              Waiting list <span className="text-sm font-normal text-mute">~{q.waiting.length * q.avg} min to clear</span>
            </h2>
            {q.queue.length === 0 && (
              <div className="px-6 py-12 text-center">
                <p className="font-medium">Nobody waiting</p>
                <p className="mt-1 text-sm text-mute">New tokens from the QR or the walk-in form appear here.</p>
              </div>
            )}
            <ul className="divide-y divide-line">
              {q.queue.map((t, i) => (
                <li key={t.n} className="rise flex items-center gap-3 px-5 py-3 sm:gap-4 sm:px-6" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                  <span className={`num grid h-11 w-14 shrink-0 place-items-center rounded-xl text-lg font-bold ${i === 0 ? "bg-sun text-ink" : "bg-brand-soft text-brand-dark"}`}>{t.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-medium">{t.name}</span>
                      {t.priority && <span className="shrink-0 rounded-full bg-sun-soft px-2 py-0.5 text-xs font-medium text-[#8a5410]">Recalled</span>}
                      {i < 2 && !t.priority && <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">Next up</span>}
                    </span>
                    <span className="block text-sm text-mute">{t.walkin ? "Walk-in" : "QR"} · waiting {ago(t.joinedAt, q.now)}</span>
                  </span>
                  {t.phone && (
                    <a target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-xl px-3 py-2 text-sm font-medium text-[#187540] ring-1 ring-line transition-colors hover:bg-[#e7f7df]"
                      href={waLink(`Hello ${t.name}, your token #${t.n} at ${q.clinic.name} is coming up soon. Please come to the clinic now.`, intl(t.phone))}>
                      WhatsApp
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className={`${card} flex flex-col items-center gap-5 p-5 sm:flex-row sm:p-6`}>
            {qr ? <img src={qr} alt="QR code that opens the patient sign-in page" className="h-32 w-32 rounded-xl" /> : <div className="h-32 w-32 rounded-xl bg-paper" />}
            <div>
              <h2 className="font-semibold tracking-tight">Reception QR</h2>
              <p className="mt-1 text-sm text-ink-2">Print this and keep it at the desk. Patients scan it, enter their name and number, and get a token on their phone.</p>
              {qr && <a href={qr} download="sunrise-clinic-qr.png" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">Download QR</a>}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
