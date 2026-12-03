"use client";
import { Suspense, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useQueue, waLink } from "@/lib/client";
import { Live, Mark, Num } from "@/components/ui";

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
    <ol className="flex items-center gap-1.5" aria-label="Queue from the doctor's cabin to you">
      {shown.map((t, i) => t === null
        ? <li key="gap" className="px-0.5 text-mute">···</li>
        : (
          <li key={t} className={`rise num grid h-10 min-w-10 flex-1 place-items-center rounded-xl px-1 text-sm font-semibold ${t === q.current ? "bg-brand text-white" : t === n ? "bg-sun text-ink" : "bg-white text-ink-2 ring-1 ring-line"}`} style={{ animationDelay: `${i * 40}ms` }}>
            {t}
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

  if (!q) return <main className="grid flex-1 place-items-center text-mute">Loading your token…</main>;

  const link = typeof location !== "undefined" ? location.href : "";
  const share = `My token at ${q.clinic.name} is #${n}. Track the queue live: ${link}`;
  const turn = st.kind === "turn";
  const waitingKind = st.kind === "wait" || st.kind === "near";
  const line = {
    turn: <>It&apos;s your turn. Please go to {q.clinic.doctor}&apos;s cabin.</>,
    near: <>Almost there. Please stay near the cabin.</>,
    wait: <>You&apos;re in the queue. We&apos;ll keep this page updated.</>,
    skipped: <span className="text-red-700">You missed your turn. Please tell the reception desk.</span>,
    done: <>Your visit is complete. Get well soon.</>,
    missing: <>We could not find this token for today.</>,
  }[st.kind];

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold"><Mark className="h-7 w-7" />{q.clinic.name}</span>
        <Live error={error} label="Live" className="text-mute" />
      </header>

      {/* Ticket */}
      <section key={st.kind} className={`fade-in mt-6 overflow-hidden rounded-[28px] transition-colors ${turn ? "called bg-brand text-white" : "bg-white ring-1 ring-line"}`}>
        <div className="px-6 pb-6 pt-5 text-center">
          <p className={`text-sm ${turn ? "text-white/80" : "text-mute"}`}>Your token</p>
          <p className={`mt-1 text-[7.5rem] font-bold leading-[0.85] tracking-[-0.06em] ${turn ? "" : "text-brand"}`}><span className="num">#{n}</span></p>
          <p className={`mx-auto mt-4 max-w-xs text-xl font-semibold leading-snug tracking-tight text-balance ${turn ? "" : "text-ink"}`}>{line}</p>
        </div>
        {waitingKind && (
          <>
            <div className="relative mx-6 h-3 ticket-edge">
              <span className="absolute -left-9 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-paper ring-1 ring-line" />
              <span className="absolute -right-9 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-paper ring-1 ring-line" />
            </div>
            <dl className="grid grid-cols-3 divide-x divide-line px-2 py-4 text-center">
              {[["Now serving", q.current ? `#${q.current}` : "–"], ["Ahead of you", st.ahead], ["Est. wait", `~${st.eta}m`]].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-mute">{k}</dt>
                  <dd className="mt-1 whitespace-nowrap text-[1.7rem] font-bold leading-none"><Num v={v} /></dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>

      {st.kind === "near" && (
        <div role="alert" className="fade-in mt-4 flex gap-3 rounded-2xl bg-sun-soft p-4 ring-1 ring-sun/40">
          <span className="mt-1.5 text-sun"><span className="live-dot" /></span>
          <p className="text-lg font-semibold leading-snug text-ink">
            Only {st.ahead} {st.ahead === 1 ? "patient" : "patients"} ahead. Please stay near the doctor&apos;s cabin.
          </p>
        </div>
      )}
      {q.paused && <div className="fade-in mt-4 rounded-2xl bg-white p-4 text-lg ring-1 ring-line">The doctor is on a short break. The queue will continue soon.</div>}

      {waitingKind && (
        <section className="mt-6">
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <h2 className="font-semibold">Your place in line</h2>
            <span className="text-mute">avg {q.avg} min per patient</span>
          </div>
          <Track q={q} n={n} />
          <div className="mt-2 flex justify-between text-xs text-mute"><span>With doctor</span><span>You</span></div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-semibold">WhatsApp update</h2>
        <p className="text-sm text-mute">When you are 2 away, the clinic can send you this message:</p>
        <div className="relative mt-3 max-w-[85%] rounded-2xl rounded-tl-md bg-[#e7f7df] p-4 text-[15px] leading-relaxed text-ink shadow-[0_1px_0_rgb(0_0_0/0.06)]">
          Hello, your token <b>#{n}</b> at {q.clinic.name} is 2 away. Please come to the clinic now.
          <span className="mt-1 block text-right text-xs text-mute">{q.clinic.name}</span>
        </div>
        <a href={waLink(share)} target="_blank" rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1f8f4e] py-4 text-lg font-medium text-white transition-[background-color,transform] hover:bg-[#187540] active:scale-[0.98]">
          Share my token on WhatsApp
        </a>
        <p className="mt-2 text-center text-sm text-mute">Send this live link to family so they know when you&apos;re in.</p>
      </section>
    </main>
  );
}
