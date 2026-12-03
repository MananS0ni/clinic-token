"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { intl, post, useQueue, waLink } from "@/lib/client";
import { Flap, Live, Logo, btn, input, label } from "@/components/ui";

const ago = (t, now) => `${Math.max(0, Math.round((now - t) / 60000))} min`;
const panel = "border-t-2 border-ink bg-white";

export default function Reception() {
  const [q, connErr, refresh] = useQueue(5000, true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => { QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 320, color: { dark: "#111111" } }).then(setQr); }, []);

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

  if (!q) return <main className={`grid flex-1 place-items-center text-mute ${label}`}>Loading queue…</main>;
  const cur = q.tokens.find((t) => t.n === q.current);
  const skipped = q.tokens.filter((t) => t.status === "skipped");
  const seenPct = q.stats.total ? Math.round((q.stats.seen / q.stats.total) * 100) : 0;

  return (
    <div className="flex-1">
      <header className="border-b border-ink bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
          <Logo />
          <span className="hidden h-5 w-px bg-ink sm:block" />
          <span className="text-sm text-ink-2"><b className="font-semibold text-ink">{q.clinic.name}</b> · {q.clinic.doctor}</span>
          <Live error={connErr} text="Live" className="text-ink-2" />
          <nav className={`flex w-full flex-wrap gap-x-5 gap-y-1 sm:ml-auto sm:w-auto ${label}`}>
            <Link href="/tv" target="_blank" className="underline-offset-4 hover:underline">TV screen ↗</Link>
            <Link href="/join" target="_blank" className="underline-offset-4 hover:underline">Patient page ↗</Link>
            <button onClick={() => confirm("Reset the demo queue to sample data?") && act("reset")} className="text-mute hover:text-ink">Reset demo</button>
            <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); location.href = "/"; }} className="text-mute hover:text-ink">Log out</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-6">
          <section className={`bg-board text-paper ${q.paused ? "outline-4 outline-signal" : ""}`}>
            <div className="flex items-center justify-between border-b border-paper/15 text-paper/60">
              {/* blinks on a new call; separate element so the buttons keep keyboard focus */}
              <h2 key={q.current} className={`blink px-5 py-2.5 ${label}`}>Now serving</h2>
              {q.paused
                ? <span className={`mr-5 bg-signal px-2 py-1 text-ink ${label}`}>Queue paused</span>
                : <span className={`px-5 ${label}`}>{q.stats.waiting} waiting</span>}
            </div>
            <div className="px-5 pt-5 pb-5">
              <p className="text-[7rem] font-bold leading-none sm:text-[9rem]"><Flap v={q.current ?? "–"} tile /></p>
              <p className="mt-4 min-h-6 text-paper/75">
                {cur ? <><b className="font-semibold text-paper">{cur.name}</b>{cur.walkin ? " (walk-in)" : ""} · with doctor for {ago(cur.calledAt, q.now)}</> : "No patient with the doctor"}
              </p>
            </div>
            <button disabled={busy || q.paused || (!q.waiting.length && !cur)} onClick={() => act("next")} className={`${btn} flex w-full items-center justify-between bg-signal px-5 py-5 text-xl font-semibold text-ink hover:bg-[#ff6a26]`}>
              <span>Next patient</span><span className="num">{q.waiting[0] ? `→ ${q.waiting[0]}` : ""}</span>
            </button>
            <div className="grid grid-cols-2 divide-x divide-paper/15 border-t border-paper/15">
              <button disabled={busy || !cur} onClick={() => act("skip")} className={`${btn} hover:bg-paper/10`}>Skip</button>
              <button disabled={busy} onClick={() => act("pause")} className={`${btn} ${q.paused ? "bg-paper text-ink hover:bg-white" : "hover:bg-paper/10"}`}>
                {q.paused ? "Resume queue" : "Pause queue"}
              </button>
            </div>
            {(msg || connErr) && <p className={`fade-in border-t border-paper/15 px-5 py-3 text-signal ${label}`} role="status">{msg || connErr}</p>}
          </section>

          <section className={`${panel} p-5`}>
            <h2 className={label}>Add walk-in</h2>
            <p className="mt-1 text-sm text-mute">For patients without a phone, or who prefer the desk.</p>
            <form onSubmit={walkin} className="mt-4 space-y-3">
              <input name="name" required maxLength={60} placeholder="Patient name" className={input} />
              <input name="phone" inputMode="numeric" maxLength={13} placeholder="Mobile (optional)" className={input} />
              <button disabled={busy} className={`${btn} flex w-full justify-between bg-ink text-paper hover:bg-signal hover:text-ink`}>Give token <span className="num">#{(q.tokens.at(-1)?.n || 0) + 1}</span></button>
            </form>
          </section>

          {skipped.length > 0 && (
            <section className={`${panel} p-5`}>
              <h2 className={label}>Skipped · {skipped.length}</h2>
              <ul className="mt-2 divide-y divide-line">
                {skipped.map((t) => (
                  <li key={t.n} className="rise flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0 truncate"><b className="num mr-3">{t.n}</b>{t.name}</span>
                    <button disabled={busy} onClick={() => act("recall", { n: t.n })} className={`shrink-0 border border-ink px-3 py-1.5 transition-colors hover:bg-ink hover:text-paper ${label}`}>Recall to front</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className={panel}>
            <dl className="grid grid-cols-2 sm:grid-cols-4">
              {[["Seen today", q.stats.seen], ["Waiting", q.stats.waiting], ["Avg per patient", `${q.avg} min`], ["Tokens today", q.stats.total]].map(([k, v], i) => (
                <div key={k} className={`border-line p-4 sm:p-5 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
                  <dt className={`text-mute ${label}`}>{k}</dt>
                  <dd className="mt-2 text-[2.25rem] font-bold leading-none"><Flap v={v} /></dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-line px-4 pb-4 pt-3 sm:px-5">
              <div className="flex h-2 bg-paper" role="img" aria-label={`${seenPct}% of today's tokens seen`}>
                <div className="h-full bg-ink transition-[width] duration-700" style={{ width: `${seenPct}%` }} />
              </div>
              <p className={`mt-2 text-mute ${label}`}>{seenPct}% seen · {q.stats.walkins} walk-ins · {q.stats.skipped} skipped</p>
            </div>
          </section>

          <section className={panel}>
            <h2 className={`flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 ${label}`}>
              Waiting list <span className="text-mute">~{q.waiting.length * q.avg} min to clear</span>
            </h2>
            {q.queue.length === 0 && (
              <div className="px-5 py-12 text-center">
                <p className="text-lg font-semibold">Nobody waiting</p>
                <p className="mt-1 text-sm text-mute">New tokens from the QR or the walk-in form appear here.</p>
              </div>
            )}
            <ul>
              {q.queue.map((t, i) => (
                <li key={t.n} className="rise flex items-center gap-4 border-b border-line px-4 py-3 last:border-b-0 sm:px-5" style={{ animationDelay: `${Math.min(i, 8) * 25}ms` }}>
                  <span className={`num grid h-11 w-14 shrink-0 place-items-center text-xl font-bold ${i === 0 ? "bg-signal text-ink" : "bg-ink text-paper"}`}>{t.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-medium">{t.name}</span>
                      {t.priority && <span className={`shrink-0 border border-ink px-1.5 py-0.5 ${label}`}>Recalled</span>}
                    </span>
                    <span className={`block text-mute ${label}`}>{t.walkin ? "Walk-in" : "QR"} · waiting {ago(t.joinedAt, q.now)}{i < 2 ? " · next up" : ""}</span>
                  </span>
                  {t.phone && (
                    <a target="_blank" rel="noopener noreferrer" className={`shrink-0 border border-ink/30 px-3 py-2 transition-colors hover:border-ink hover:bg-ink hover:text-paper ${label}`}
                      href={waLink(`Hello ${t.name}, your token #${t.n} at ${q.clinic.name} is coming up soon. Please come to the clinic now.`, intl(t.phone))}>
                      WhatsApp
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className={`${panel} flex flex-col items-center gap-5 p-5 sm:flex-row`}>
            {qr ? <img src={qr} alt="QR code that opens the patient sign-in page" className="h-32 w-32" /> : <div className="h-32 w-32 bg-paper" />}
            <div>
              <h2 className={label}>Reception QR</h2>
              <p className="mt-2 text-sm text-ink-2">Print this and keep it at the desk. Patients scan it, enter their name and number, and get a token on their phone.</p>
              {qr && <a href={qr} download="sunrise-clinic-qr.png" className={`mt-3 inline-block underline underline-offset-4 ${label}`}>Download QR</a>}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
