"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useQueue } from "@/lib/client";
import { Flap, Mark } from "@/components/ui";

const lbl = "font-mono uppercase tracking-[0.12em]";

export default function TV() {
  const [q, error] = useQueue(4000);
  const [qr, setQr] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 300, color: { dark: "#111111", light: "#f2f1ec" } }).then(setQr);
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  if (!q) return <main className="flex-1 bg-board" />;
  const next = q.waiting.slice(0, 3);

  return (
    <main className="flex min-h-dvh flex-col bg-board text-paper md:h-dvh md:overflow-hidden">
      <header className="flex items-center justify-between gap-4 border-b border-paper/20 px-[3vw] py-[2vh] text-[clamp(0.9rem,1.5vw,2.2rem)]">
        <span className="flex items-center gap-[0.7em]">
          <Mark light className="!h-[1.8em] !w-[1.8em]" />
          <span className="font-semibold">{q.clinic.name}</span>
          <span className={`hidden text-paper/50 sm:inline ${lbl} text-[0.8em]`}>{q.clinic.doctor}</span>
        </span>
        <span className="num font-mono text-[1.4em] font-semibold">{time}</span>
      </header>

      <div className="grid flex-1 grid-cols-1 md:grid-cols-[1.6fr_1fr]">
        <section className="flex flex-col border-b border-paper/20 md:border-b-0 md:border-r">
          <p key={q.current} className={`blink self-start px-[3vw] py-[1.2vh] text-[clamp(1rem,2vw,3rem)] ${lbl} ${q.paused ? "text-signal" : "text-paper/70"}`}>
            {q.paused ? "Short break" : "Now serving"}
          </p>
          <div className="flex flex-1 items-center px-[3vw]">
            <p className="text-[clamp(8rem,24vw,34rem)] font-bold leading-none"><Flap v={q.current ?? "–"} tile /></p>
          </div>
          <p className="border-t border-paper/20 px-[3vw] py-[2vh] text-[clamp(1.1rem,2vw,3rem)] font-medium">
            {q.paused ? "The doctor will be back shortly" : q.current ? <>Token <span className="num">{q.current}</span>, please go to {q.clinic.doctor}&apos;s cabin</> : "Waiting for the first patient"}
          </p>
        </section>

        <section className="flex flex-col">
          <p className={`px-[3vw] py-[1.2vh] text-[clamp(1rem,2vw,3rem)] text-paper/70 ${lbl}`}>Next</p>
          <ol className="flex flex-1 flex-col border-t border-paper/20">
            {next.map((n, i) => (
              <li key={i} className={`flex flex-1 items-center justify-between border-b border-paper/20 px-[3vw] py-[1vh] ${i === 0 ? "bg-signal text-ink" : ""}`}>
                <span className="text-[clamp(3.5rem,8vw,12rem)] font-bold leading-none"><Flap v={n} /></span>
                {i === 0 && <span className={`text-[clamp(0.9rem,1.4vw,2.2rem)] font-semibold ${lbl}`}>Get ready</span>}
              </li>
            ))}
            {!next.length && <li className="flex flex-1 items-center px-[3vw] text-[clamp(1.5rem,2.6vw,4rem)] text-paper/60">No one waiting</li>}
          </ol>
        </section>
      </div>

      <footer className="flex items-center gap-[2vw] border-t border-paper/20 px-[3vw] py-[2vh] text-[clamp(0.95rem,1.5vw,2.2rem)]">
        {qr && <img src={qr} alt="" className="h-[11vh] min-h-20 w-auto" />}
        <p className="max-w-[28ch] leading-snug">Scan to get your token and follow the queue on your phone.</p>
        <dl className={`ml-auto flex gap-[3vw] text-right ${lbl} text-[0.8em] text-paper/60`}>
          {error ? <dd>Reconnecting…</dd> : <>
            <div><dt>Waiting</dt><dd className="num mt-1 text-[2em] font-bold text-paper normal-case tracking-normal"><Flap v={q.waiting.length} /></dd></div>
            <div><dt>Avg visit</dt><dd className="num mt-1 text-[2em] font-bold text-paper normal-case tracking-normal"><Flap v={`${q.avg}m`} /></dd></div>
          </>}
        </dl>
      </footer>
    </main>
  );
}
