"use client";
import { Suspense, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useQueue, waLink } from "@/lib/client";

// Where this token stands, from the public queue.
function statusOf(q, n) {
  if (q.current === n) return { kind: "turn" };
  const i = q.waiting.indexOf(n);
  if (i >= 0) { const ahead = i + (q.current ? 1 : 0); return { kind: ahead <= 2 ? "near" : "wait", ahead, eta: ahead * q.avg }; }
  if (q.skipped.includes(n)) return { kind: "skipped" };
  return { kind: n > 0 && n <= q.last ? "done" : "missing" };
}

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><TokenStatus /></Suspense>;
}

function TokenStatus() {
  const n = Number(useParams().n);
  const [q, error] = useQueue(5000);
  const st = q && statusOf(q, n);
  const prev = useRef(null);

  useEffect(() => {
    if (!st) return;
    if (prev.current && prev.current !== st.kind && (st.kind === "near" || st.kind === "turn")) navigator.vibrate?.([300, 150, 300]);
    prev.current = st.kind;
    document.title = st.kind === "turn" ? "Your turn now · Clinic Token" : `Token #${n} · Clinic Token`;
  }, [st?.kind, n]);

  if (!q) return <main className="grid flex-1 place-items-center text-slate-500">Loading your token…</main>;

  const link = typeof location !== "undefined" ? location.href : "";
  const share = `My token at ${q.clinic.name} is #${n}. Track the queue live: ${link}`;
  const turn = st.kind === "turn";

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-6">
      <header className="flex items-center justify-between text-sm">
        <span className="font-medium">{q.clinic.name}</span>
        <span className="flex items-center gap-1.5 text-slate-500">
          <span className={`h-2 w-2 rounded-full ${error ? "bg-amber-500" : "bg-go"}`} />
          {error || "Live, updates by itself"}
        </span>
      </header>

      <section className={`fade-in mt-5 rounded-3xl p-6 text-center ${turn ? "bg-go text-white" : "bg-brand-soft"}`} key={st.kind}>
        <p className={`text-lg ${turn ? "text-white/90" : "text-slate-600"}`}>Your token</p>
        <p className={`num text-[7rem] font-bold leading-none ${turn ? "" : "text-brand"}`}>#{n}</p>
        {turn && <p className="mt-3 text-2xl font-semibold">It&apos;s your turn. Please go to {q.clinic.doctor}&apos;s cabin.</p>}
        {st.kind === "skipped" && <p className="mt-3 text-xl font-medium text-red-700">You missed your turn. Please tell the reception desk.</p>}
        {st.kind === "done" && <p className="mt-3 text-xl font-medium">Your visit is complete. Get well soon.</p>}
        {st.kind === "missing" && <p className="mt-3 text-xl font-medium">We could not find this token for today.</p>}
      </section>

      {st.kind === "near" && (
        <div role="alert" className="fade-in mt-4 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-lg font-semibold text-amber-900">
          Almost your turn: only {st.ahead} {st.ahead === 1 ? "patient" : "patients"} ahead. Please stay near the doctor&apos;s cabin.
        </div>
      )}
      {q.paused && <div className="mt-4 rounded-2xl bg-slate-100 p-4 text-lg">The doctor is on a short break. The queue will continue soon.</div>}

      {!turn && (
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[["Now serving", q.current ? `#${q.current}` : "–"], ["Ahead", st.ahead ?? "–"], ["Wait", st.eta != null ? `~${st.eta}m` : "–"]].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-slate-200 px-2 py-3">
              <dt className="text-sm text-slate-500">{k}</dt>
              <dd className="num mt-1 whitespace-nowrap text-3xl font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <section className="mt-8">
        <h2 className="font-semibold">WhatsApp update</h2>
        <p className="text-sm text-slate-500">When you are 2 away, the clinic can send you this message:</p>
        <div className="mt-3 rounded-2xl bg-[#e7f7df] p-4 text-[15px] leading-relaxed text-slate-800">
          Hello, your token <b>#{n}</b> at {q.clinic.name} is 2 away. Please come to the clinic now.
          <span className="mt-1 block text-right text-xs text-slate-500">{q.clinic.name}</span>
        </div>
        <a href={waLink(share)} target="_blank" rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f8f4e] py-4 text-lg font-medium text-white transition-colors hover:bg-[#187540]">
          Share my token on WhatsApp
        </a>
        <p className="mt-2 text-center text-sm text-slate-500">Send this live link to family so they know when you&apos;re in.</p>
      </section>
    </main>
  );
}
