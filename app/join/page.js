"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, useQueue } from "@/lib/client";
import { Flap, Live, Mark, btn, input, label } from "@/components/ui";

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
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10">
      <header className="flex items-center justify-between border-b border-ink py-3">
        <Mark />
        <Live error={connErr} text="Queue is live" className="text-ink-2" />
      </header>

      <section className="rise pt-8">
        <p className={`text-mute ${label}`}>Welcome to</p>
        <h1 className="mt-2 text-[2.75rem] font-bold leading-none tracking-[-0.045em]">Sunrise Clinic</h1>
        <p className="mt-2 text-ink-2">Dr. Neha Shah · General physician · Ahmedabad</p>
      </section>

      <dl className="mt-6 grid grid-cols-3 border-y border-ink">
        {[["Now serving", q?.current ?? "–"], ["Waiting", q ? q.waiting.length : "–"], ["Your wait", ahead != null ? `~${ahead * q.avg}m` : "–"]].map(([k, v], i) => (
          <div key={k} className={`py-3 ${i ? "border-l border-line pl-3" : ""}`}>
            <dt className={`text-mute ${label}`}>{k}</dt>
            <dd className="mt-1.5 text-[1.9rem] font-bold leading-none">
              <Flap v={v} />
            </dd>
          </div>
        ))}
      </dl>

      {saved && (
        <a href={`/t/${saved}`} className="mt-4 flex items-center justify-between gap-3 border-l-4 border-signal bg-white px-4 py-3.5 transition-colors hover:bg-ink hover:text-paper">
          <span>You already have token <b className="num">#{saved}</b> today.</span>
          <span className={`shrink-0 ${label}`}>View →</span>
        </a>
      )}

      <form onSubmit={submit} className="mt-8 space-y-5">
        <h2 className={`border-b border-line pb-2 ${label}`}>Get your token</h2>
        <label className="block">
          <span className={`mb-1.5 block text-ink-2 ${label}`}>Patient name</span>
          <input name="name" required maxLength={60} autoComplete="name" className={input} placeholder="e.g. Ramesh Patel" />
        </label>
        <label className="block">
          <span className={`mb-1.5 block text-ink-2 ${label}`}>Mobile number</span>
          <div className="flex">
            <span className="grid place-items-center border border-r-0 border-ink/25 bg-paper px-3.5 text-lg text-mute">+91</span>
            <input name="phone" required inputMode="numeric" pattern="[0-9 ]{10,13}" maxLength={13} autoComplete="tel-national" className={input} placeholder="98250 12345" />
          </div>
          <span className="mt-1.5 block text-sm text-mute">Only used to send you a WhatsApp update.</span>
        </label>
        {error && <p className="fade-in border-l-4 border-signal bg-white px-4 py-3" role="alert">{error}</p>}
        <button disabled={busy} className={`${btn} flex w-full items-center justify-between bg-ink py-4 text-lg text-paper hover:bg-signal hover:text-ink`}>
          {busy ? "Getting your token…" : "Get my token"}<span aria-hidden>→</span>
        </button>
        <p className="text-sm text-mute">No app to install. Keep this page open to follow the queue.</p>
      </form>
    </main>
  );
}
