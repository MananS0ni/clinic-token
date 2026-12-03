"use client";
import { Suspense, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useQueue, waLink } from "@/lib/client";
import { Flap, Live, Mark, label } from "@/components/ui";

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

// The line from the doctor's cabin to this patient, shortened in the middle when long.
function Track({ q, n }) {
  const line = [q.current, ...q.waiting.slice(0, q.waiting.indexOf(n) + 1)].filter(Boolean);
  const shown = line.length > 7 ? [...line.slice(0, 3), null, ...line.slice(-3)] : line;
  return (
    <ol className="flex border border-ink" aria-label="Queue from the doctor's cabin to you">
      {shown.map((t, i) => t === null
        ? <li key="gap" className="grid flex-1 place-items-center border-l border-line text-mute">···</li>
        : (
          <li key={t} className={`num grid h-12 flex-1 place-items-center text-base font-semibold ${i ? "border-l border-line" : ""} ${t === q.current ? "bg-ink text-paper" : t === n ? "bg-signal text-ink" : "bg-white"}`}>
            <Flap v={t} />
          </li>
        ))}
    </ol>
  );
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

  if (!q) return <main className={`grid flex-1 place-items-center text-mute ${label}`}>Loading your token…</main>;

  const link = typeof location !== "undefined" ? location.href : "";
  const share = `My token at ${q.clinic.name} is #${n}. Track the queue live: ${link}`;
  const turn = st.kind === "turn";
  const waitingKind = st.kind === "wait" || st.kind === "near";
  const line = {
    turn: <>It&apos;s your turn. Please go to {q.clinic.doctor}&apos;s cabin.</>,
    near: <>Almost there. Please stay near the cabin.</>,
    wait: <>You&apos;re in the queue. This page updates by itself.</>,
    skipped: <>You missed your turn. Please tell the reception desk.</>,
    done: <>Your visit is complete. Get well soon.</>,
    missing: <>We could not find this token for today.</>,
  }[st.kind];

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10">
      <header className="flex items-center justify-between border-b border-ink py-3">
        <span className="flex items-center gap-2.5 text-sm font-semibold"><Mark />{q.clinic.name}</span>
        <Live error={error} text="Live" className="text-ink-2" />
      </header>

      <section key={st.kind} className={`fade-in -mx-5 mt-0 px-5 pt-6 pb-6 ${turn ? "bg-signal" : ""}`}>
        <div className="flex items-baseline justify-between">
          <p className={`${turn ? "text-ink" : "text-mute"} ${label}`}>Your token</p>
          {st.kind !== "wait" && <p className={`px-2 py-1 ${label} ${turn ? "bg-ink text-paper" : st.kind === "near" ? "bg-signal text-ink" : "border border-ink"}`}>
            {{ turn: "Your turn", near: "Almost there", skipped: "Missed", done: "Complete", missing: "Not found" }[st.kind]}
          </p>}
        </div>
        <p className="mt-3 text-[8.5rem] font-bold leading-none"><Flap v={n} tile /></p>
        <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-balance">{line}</p>
      </section>

      {waitingKind && (
        <dl className="grid grid-cols-3 border-y border-ink">
          {[["Now serving", q.current ?? "–"], ["Ahead of you", st.ahead], ["Est. wait", `~${st.eta}m`]].map(([k, v], i) => (
            <div key={k} className={`py-3 ${i ? "border-l border-line pl-3" : ""}`}>
              <dt className={`text-mute ${label}`}>{k}</dt>
              <dd className="mt-1.5 whitespace-nowrap text-[2rem] font-bold leading-none"><Flap v={v} /></dd>
            </div>
          ))}
        </dl>
      )}

      {st.kind === "near" && (
        <div role="alert" className="fade-in mt-4 border-l-4 border-signal bg-white p-4 text-lg font-semibold leading-snug">
          Only {st.ahead} {st.ahead === 1 ? "patient" : "patients"} ahead. Please stay near the doctor&apos;s cabin.
        </div>
      )}
      {q.paused && <div className="fade-in mt-4 border-l-4 border-ink bg-white p-4 text-lg">The doctor is on a short break. The queue will continue soon.</div>}

      {waitingKind && (
        <section className="mt-8">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className={label}>Your place in line</h2>
            <span className={`text-mute ${label}`}>avg {q.avg} min each</span>
          </div>
          <Track q={q} n={n} />
          <div className={`mt-1.5 flex justify-between text-mute ${label}`}><span>With doctor</span><span>You</span></div>
        </section>
      )}

      <section className="mt-10">
        <h2 className={`border-b border-ink pb-2 ${label}`}>WhatsApp update</h2>
        <p className="mt-3 text-sm text-mute">When you are 2 away, the clinic can send you this message:</p>
        <blockquote className="mt-3 border-l-4 border-ink bg-white p-4 text-[15px] leading-relaxed">
          Hello, your token <b>#{n}</b> at {q.clinic.name} is 2 away. Please come to the clinic now.
          <span className={`mt-2 block text-right text-mute ${label}`}>{q.clinic.name}</span>
        </blockquote>
        <a href={waLink(share)} target="_blank" rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-between bg-ink px-5 py-4 text-lg font-medium text-paper transition-colors hover:bg-signal hover:text-ink">
          Share my token on WhatsApp <span aria-hidden>→</span>
        </a>
        <p className="mt-2 text-sm text-mute">Send this live link to family so they know when you&apos;re in.</p>
      </section>
    </main>
  );
}
