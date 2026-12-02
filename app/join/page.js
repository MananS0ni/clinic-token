"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, useQueue } from "@/lib/client";
import { btn, input } from "@/components/ui";

export default function Join() {
  const router = useRouter();
  const [q] = useQueue(10000);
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

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-8">
      <p className="text-sm font-medium text-brand">Welcome to</p>
      <h1 className="text-3xl font-semibold tracking-tight">Sunrise Clinic</h1>
      <p className="mt-1 text-slate-600">Dr. Neha Shah · Ahmedabad</p>

      {q && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-brand-soft p-4">
            <p className="text-sm text-slate-600">Now serving</p>
            <p className="num text-4xl font-semibold text-brand">{q.current ? `#${q.current}` : "–"}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Waiting</p>
            <p className="num text-4xl font-semibold">{q.waiting.length}</p>
          </div>
        </div>
      )}

      {saved && (
        <a href={`/t/${saved}`} className="mt-6 block rounded-2xl border border-brand/30 p-4 text-brand hover:bg-brand-soft">
          You already have token <b className="num">#{saved}</b> today. View its status →
        </a>
      )}

      <form onSubmit={submit} className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-1.5 block font-medium">Patient name</span>
          <input name="name" required maxLength={60} autoComplete="name" className={input} placeholder="e.g. Ramesh Patel" />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">Mobile number</span>
          <div className="flex gap-2">
            <span className="grid place-items-center rounded-xl border border-slate-300 bg-slate-50 px-3 text-lg text-slate-600">+91</span>
            <input name="phone" required inputMode="numeric" pattern="[0-9 ]{10,13}" maxLength={13} autoComplete="tel-national" className={input} placeholder="98250 12345" />
          </div>
          <span className="mt-1.5 block text-sm text-slate-500">Only used to send you a WhatsApp update.</span>
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-700" role="alert">{error}</p>}
        <button disabled={busy} className={`${btn} w-full bg-brand py-4 text-lg text-white hover:bg-brand-dark`}>
          {busy ? "Getting your token…" : "Get my token"}
        </button>
      </form>
    </main>
  );
}
