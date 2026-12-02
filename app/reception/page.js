"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { intl, post, useQueue, waLink } from "@/lib/client";
import { Logo, btn, input } from "@/components/ui";

const ago = (t, now) => `${Math.max(0, Math.round((now - t) / 60000))} min`;

export default function Reception() {
  const [q, connErr, refresh] = useQueue(5000, true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => { QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 320, color: { dark: "#0f172a" } }).then(setQr); }, []);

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

  if (!q) return <main className="grid flex-1 place-items-center text-slate-500">Loading queue…</main>;
  const cur = q.tokens.find((t) => t.n === q.current);
  const skipped = q.tokens.filter((t) => t.status === "skipped");

  return (
    <div className="flex-1 bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo />
          <span className="text-slate-500">{q.clinic.name} · {q.clinic.doctor}</span>
          <nav className="ml-auto flex flex-wrap gap-4 text-sm">
            <Link href="/tv" target="_blank" className="text-brand hover:underline">TV screen</Link>
            <Link href="/join" target="_blank" className="text-brand hover:underline">Patient page</Link>
            <button onClick={() => confirm("Reset the demo queue to sample data?") && act("reset")} className="text-slate-500 hover:text-ink">Reset demo</button>
            <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); location.href = "/"; }} className="text-slate-500 hover:text-ink">Log out</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-5">
          <section className={`rounded-2xl border bg-white p-6 ${q.paused ? "border-amber-300" : "border-slate-200"}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-slate-600">Now serving</h2>
              {q.paused && <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">Queue paused</span>}
            </div>
            <p className="num fade-in text-8xl font-bold text-brand" key={q.current}>{q.current ? `#${q.current}` : "–"}</p>
            <p className="mt-1 h-6 text-slate-600">{cur ? `${cur.name}${cur.walkin ? " (walk-in)" : ""} · with doctor for ${ago(cur.calledAt, q.now)}` : "No patient with the doctor"}</p>
            <button disabled={busy || q.paused || (!q.waiting.length && !cur)} onClick={() => act("next")} className={`${btn} mt-5 w-full bg-brand py-4 text-xl text-white hover:bg-brand-dark`}>
              Next patient{q.waiting[0] ? ` → #${q.waiting[0]}` : ""}
            </button>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button disabled={busy || !cur} onClick={() => act("skip")} className={`${btn} border border-slate-300 hover:bg-slate-50`}>Skip</button>
              <button disabled={busy} onClick={() => act("pause")} className={`${btn} border ${q.paused ? "border-go bg-go-soft text-go" : "border-slate-300 hover:bg-slate-50"}`}>
                {q.paused ? "Resume queue" : "Pause queue"}
              </button>
            </div>
            {(msg || connErr) && <p className="mt-3 text-sm text-slate-600" role="status">{msg || connErr}</p>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Add walk-in</h2>
            <form onSubmit={walkin} className="mt-3 space-y-3">
              <input name="name" required maxLength={60} placeholder="Patient name" className={input} />
              <input name="phone" inputMode="numeric" maxLength={13} placeholder="Mobile (optional)" className={input} />
              <button disabled={busy} className={`${btn} w-full bg-ink text-white hover:bg-slate-700`}>Give token #{(q.tokens.at(-1)?.n || 0) + 1}</button>
            </form>
          </section>

          {skipped.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold">Skipped</h2>
              <ul className="mt-2 divide-y divide-slate-100">
                {skipped.map((t) => (
                  <li key={t.n} className="flex items-center justify-between py-2">
                    <span><b className="num">#{t.n}</b> {t.name}</span>
                    <button disabled={busy} onClick={() => act("recall", { n: t.n })} className="rounded-lg px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft">Recall to front</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-5">
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Seen today", q.stats.seen], ["Waiting", q.stats.waiting], ["Avg per patient", `${q.avg} min`], ["Tokens today", q.stats.total]].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">{k}</p>
                <p className="num text-3xl font-semibold">{v}</p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white">
            <h2 className="flex items-center justify-between border-b border-slate-100 px-5 py-3 font-semibold">
              Waiting list <span className="text-sm font-normal text-slate-500">~{q.waiting.length * q.avg} min to clear</span>
            </h2>
            {q.queue.length === 0 && <p className="px-5 py-8 text-center text-slate-500">Nobody waiting.</p>}
            <ul className="divide-y divide-slate-100">
              {q.queue.map((t, i) => (
                <li key={t.n} className="flex items-center gap-3 px-5 py-3">
                  <span className="num w-12 text-xl font-semibold text-brand">#{t.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{t.name}{t.priority && <span className="ml-2 text-xs text-amber-700">recalled</span>}</span>
                    <span className="block text-sm text-slate-500">{t.walkin ? "Walk-in" : "QR"} · waiting {ago(t.joinedAt, q.now)}{i < 2 ? " · next up" : ""}</span>
                  </span>
                  {t.phone && (
                    <a target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50"
                      href={waLink(`Hello ${t.name}, your token #${t.n} at ${q.clinic.name} is coming up soon. Please come to the clinic now.`, intl(t.phone))}>
                      WhatsApp
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">
            {qr && <img src={qr} alt="QR code that opens the patient sign-in page" className="h-36 w-36" />}
            <div>
              <h2 className="font-semibold">Reception QR</h2>
              <p className="mt-1 text-sm text-slate-600">Print this and keep it at the desk. Patients scan it, enter their name and number, and get a token on their phone.</p>
              {qr && <a href={qr} download="sunrise-clinic-qr.png" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">Download QR</a>}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
