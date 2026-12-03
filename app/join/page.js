"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, useQueue } from "@/lib/client";
import { Live, Mark, Num, btn, input } from "@/components/ui";

export default function Join() {
  const router = useRouter();
  const [q, connErr] = useQueue(10000);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem("ct_token")); if (s?.date === new Date().toDateString()) setSaved(s.n); } catch {}
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    try {
      const { n } = await post("/api/queue", { action: "join", name: f.get("name"), phone: f.get("phone") });
      try { localStorage.setItem("ct_token", JSON.stringify({ n, date: new Date().toDateString() })); } catch {}
      router.push(`/t/${n}`);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  const ahead = q ? q.waiting.length + (q.current ? 1 : 0) : null;

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <Mark className="h-9 w-9" />
        <Live error={connErr} label="Queue is live" className="text-mute" />
      </header>

      <section className="rise mt-8">
        <p className="text-sm font-medium text-brand">Welcome to</p>
        <h1 className="mt-1 text-[2.4rem] font-bold leading-none tracking-[-0.04em]">Sunrise Clinic</h1>
        <p className="mt-2 text-ink-2">Dr. Neha Shah · General physician · Ahmedabad</p>
      </section>

      <section className="rise mt-6 grid grid-cols-3 divide-x divide-line rounded-3xl bg-white ring-1 ring-line" style={{ animationDelay: "80ms" }}>
        {[["Now serving", q?.current ? `#${q.current}` : "–", "text-brand"], ["Waiting", q ? q.waiting.length : "–", ""], ["Your wait", ahead != null ? `~${ahead * q.avg}m` : "–", ""]].map(([k, v, c]) => (
          <div key={k} className="px-3 py-4 text-center">
            <p className="text-xs text-mute">{k}</p>
            <p className={`mt-1 text-[1.75rem] font-bold leading-none ${c}`}><Num v={v} /></p>
          </div>
        ))}
      </section>

      {saved && (
        <a href={`/t/${saved}`} className="rise mt-4 flex items-center justify-between gap-3 rounded-2xl bg-brand-soft px-4 py-3.5 text-brand-dark transition-colors hover:bg-brand/15">
          <span>You already have token <b className="num">#{saved}</b> today.</span>
          <span className="shrink-0 font-medium">View →</span>
        </a>
      )}

      <form onSubmit={submit} className="rise mt-8 space-y-5" style={{ animationDelay: "160ms" }}>
        <h2 className="text-lg font-semibold tracking-tight">Get your token</h2>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-2">Patient name</span>
          <input name="name" required maxLength={60} autoComplete="name" className={input} placeholder="e.g. Ramesh Patel" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-2">Mobile number</span>
          <div className="flex gap-2">
            <span className="grid place-items-center rounded-2xl border border-line bg-white px-3.5 text-lg text-mute">+91</span>
            <input name="phone" required inputMode="numeric" pattern="[0-9 ]{10,13}" maxLength={13} autoComplete="tel-national" className={input} placeholder="98250 12345" />
          </div>
          <span className="mt-1.5 block text-sm text-mute">Only used to send you a WhatsApp update.</span>
        </label>
        {error && <p className="fade-in rounded-2xl bg-red-50 px-4 py-3 text-red-800 ring-1 ring-red-200" role="alert">{error}</p>}
        <button disabled={busy} className={`${btn} w-full bg-brand py-4 text-lg text-white hover:bg-brand-dark`}>
          {busy ? "Getting your token…" : "Get my token"}
        </button>
        <p className="text-center text-sm text-mute">No app to install. Keep this page open to follow the queue.</p>
      </form>
    </main>
  );
}
